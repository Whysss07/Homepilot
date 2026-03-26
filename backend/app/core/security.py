import hashlib


def hash_password(password: str) -> str:
    """对密码做简单哈希处理，便于演示环境使用。"""
    return hashlib.sha256(password.encode('utf-8')).hexdigest()


def verify_password(plain_password: str, password_hash: str) -> bool:
    """校验密码。"""
    return hash_password(plain_password) == password_hash
