from datetime import datetime
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import relationship
from .database import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    display_name = Column(String(120), nullable=False)
    streak_days = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)

    learning_progress = relationship("LearningProgress", back_populates="user")
    watchlist = relationship("WatchlistItem", back_populates="user")
    portfolio = relationship("PaperPortfolio", back_populates="user", uselist=False)


class LearningProgress(Base):
    __tablename__ = "learning_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=False)
    chapter_id = Column(String(32), nullable=False)
    quiz_score_pct = Column(Integer, nullable=True)
    completed_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("UserProfile", back_populates="learning_progress")


class WatchlistItem(Base):
    __tablename__ = "watchlist_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=False)
    symbol = Column(String(24), nullable=False, index=True)
    added_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("UserProfile", back_populates="watchlist")


class PaperPortfolio(Base):
    __tablename__ = "paper_portfolios"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), unique=True, nullable=False)
    cash_balance = Column(Float, default=100000.0, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("UserProfile", back_populates="portfolio")
    holdings = relationship("PaperHolding", back_populates="portfolio")
    transactions = relationship("PaperTransaction", back_populates="portfolio")


class PaperHolding(Base):
    __tablename__ = "paper_holdings"

    id = Column(Integer, primary_key=True, index=True)
    portfolio_id = Column(Integer, ForeignKey("paper_portfolios.id"), nullable=False)
    symbol = Column(String(24), nullable=False)
    quantity = Column(Integer, nullable=False)
    avg_price = Column(Float, nullable=False)

    portfolio = relationship("PaperPortfolio", back_populates="holdings")


class PaperTransaction(Base):
    __tablename__ = "paper_transactions"

    id = Column(Integer, primary_key=True, index=True)
    portfolio_id = Column(Integer, ForeignKey("paper_portfolios.id"), nullable=False)
    symbol = Column(String(24), nullable=False)
    side = Column(String(8), nullable=False)  # BUY or SELL
    quantity = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)
    total = Column(Float, nullable=False)
    executed_at = Column(DateTime, default=datetime.utcnow)

    portfolio = relationship("PaperPortfolio", back_populates="transactions")


class SavedScreen(Base):
    __tablename__ = "saved_screens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("user_profiles.id"), nullable=False)
    name = Column(String(120), nullable=False)
    criteria = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
