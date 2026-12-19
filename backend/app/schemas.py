import datetime as dt
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ExpenseBase(BaseModel):
    amount: float = Field(gt=0)
    category: str
    note: str = ""
    date: dt.date


class ExpenseCreate(ExpenseBase):
    pass


class ExpenseOut(ExpenseBase):
    id: int

    model_config = {"from_attributes": True}