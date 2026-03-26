from datetime import datetime

from pydantic import BaseModel, Field


class ShoppingItemCreate(BaseModel):
    family_id: int = Field(..., description="所属家庭 ID")
    name: str = Field(..., description="采购项名称")
    quantity: int = Field(default=1, ge=1, description="数量")
    estimated_price: float = Field(default=0, ge=0, description="预估单项价格")
    category: str = Field(default="日用品", description="分类")
    status: str = Field(default="pending", description="状态")
    purchaser_id: int | None = Field(default=None, description="采购人 ID")
    note: str | None = Field(default="", description="备注")


class ShoppingItemUpdate(BaseModel):
    name: str | None = None
    quantity: int | None = Field(default=None, ge=1)
    estimated_price: float | None = Field(default=None, ge=0)
    category: str | None = None
    status: str | None = None
    purchaser_id: int | None = None
    note: str | None = None


class ShoppingItemRead(BaseModel):
    id: int
    family_id: int
    name: str
    quantity: int
    estimated_price: float
    category: str
    status: str
    purchaser_id: int | None
    purchaser_name: str | None
    note: str
    created_at: datetime
