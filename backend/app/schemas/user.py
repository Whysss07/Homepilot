from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class UserBase(BaseModel):
    username: str = Field(..., description='用户名')
    nickname: str = Field(..., description='昵称')


class UserCreate(UserBase):
    password: str = Field(..., min_length=6, description='密码')


class LoginRequest(BaseModel):
    username: str = Field(..., description='用户名')
    password: str = Field(..., description='密码')


class UserRead(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserRead
