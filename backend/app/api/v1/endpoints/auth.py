from fastapi import APIRouter

from app.schemas.user import LoginRequest, LoginResponse

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest) -> LoginResponse:
    """
    登录接口占位实现。
    后续可接 JWT、短信验证码、家庭邀请码等能力。
    """
    return LoginResponse(
        access_token="demo-token",
        token_type="bearer",
        username=payload.username,
    )

