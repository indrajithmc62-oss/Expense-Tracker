from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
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


@router.get("/summary")
def summary(
    db: Session = Depends(get_db),
    user: models.User = Depends(current_user),
):
    today = date.today()
    month_start = today.replace(day=1)

    # first day of the month, 5 months back (6 months in total)
    year, month = month_start.year, month_start.month - 5
    if month < 1:
        month += 12
        year -= 1
    trend_start = date(year, month, 1)

    mine = db.query(models.Expense).filter_by(user_id=user.id)

    month_total = (
        mine.filter(models.Expense.date >= month_start)
        .with_entities(func.coalesce(func.sum(models.Expense.amount), 0))
        .scalar()
    )

    by_category = (
        mine.filter(models.Expense.date >= month_start)
        .with_entities(models.Expense.category, func.sum(models.Expense.amount))
        .group_by(models.Expense.category)
        .all()
    )

    recent = (
        mine.filter(models.Expense.date >= trend_start)
        .with_entities(models.Expense.date, models.Expense.amount)
        .all()
    )
    monthly = {}
    for day, amount in recent:
        key = day.strftime("%Y-%m")
        monthly[key] = monthly.get(key, 0) + amount

    return {
        "month_total": month_total,
        "by_category": [{"category": c, "total": t} for c, t in by_category],
        "trend": [{"month": m, "total": monthly[m]} for m in sorted(monthly)],
    }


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