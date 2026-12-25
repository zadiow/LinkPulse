from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.models.user import User
from app.repositories import user as user_repository
from app.schemas.user import UserCreate, UserLogin


async def register_user(
    db: AsyncSession,
    user_data: UserCreate,
) -> User:
    existing_email = await user_repository.get_user_by_email(
        db,
        user_data.email,
    )
    if existing_email:
        raise ValueError("Email is already registered.")

    existing_username = await user_repository.get_user_by_username(
        db,
        user_data.username,
    )
    if existing_username:
        raise ValueError("Username is already taken.")

    hashed_password = hash_password(user_data.password)

    try:
        new_user = await user_repository.create_user(
            db,
            username=user_data.username,
            email=user_data.email,
            hashed_password=hashed_password,
        )
        await db.commit()
        await db.refresh(new_user)
        return new_user
    except IntegrityError:
        await db.rollback()
        raise ValueError("Email or username is already registered.") from None
    except Exception:
        await db.rollback()
        raise


async def login_user(
    db: AsyncSession,
    user_data: UserLogin,
) -> tuple[User, str]:
    user = await user_repository.get_user_by_email(db, user_data.email)
    if not user:
        raise ValueError("Invalid email or password.")
    if not verify_password(user_data.password, user.hashed_password):
        raise ValueError("Invalid email or password.")
    if not user.is_active:
        raise ValueError("This account is inactive.")

    access_token = create_access_token(subject=str(user.id))
    return user, access_token
