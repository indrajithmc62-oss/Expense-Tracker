from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import current_user

router = APIRouter(prefix="/expenses", tags=["expenses"])


@router.get("", response_model=list[schemas.ExpenseOut])
def list_expenses(
    category: str | None = None,
    start: date | None = None,
    end: date | None = None,
    db: Session = Depends(get_db),
    user: models.User = Depends(current_user),
):
    query = db.query(models.Expense).filter_by(user_id=user.id)
    if category:
        query = query.filter(models.Expense.category == category)
    if start:
        query = query.filter(models.Expense.date >= start)
    if end:
        query = query.filter(models.Expense.date <= end)
    return query.order_by(models.Expense.date.desc()).all()


@router.post("", response_model=schemas.ExpenseOut, status_code=201)
def create_expense(
    data: schemas.ExpenseCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(current_user),
):
    expense = models.Expense(**data.model_dump(), user_id=user.id)
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.put("/{expense_id}", response_model=schemas.ExpenseOut)
def update_expense(
    expense_id: int,
    data: schemas.ExpenseCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(current_user),
):
    expense = db.query(models.Expense).filter_by(id=expense_id, user_id=user.id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    for field, value in data.model_dump().items():
        setattr(expense, field, value)
    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/{expense_id}", status_code=204)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(current_user),
):
    expense = db.query(models.Expense).filter_by(id=expense_id, user_id=user.id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    db.delete(expense)
    db.commit()