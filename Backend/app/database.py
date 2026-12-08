
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import declarative_base, sessionmaker

from . import config

# Use SSL only when connecting to TiDB Cloud.
# Local MySQL continues to use the normal connection.
connect_args = {}

if config.DB_SSL:
    connect_args = {
        "ssl_ca": config.DB_SSL_CA,
        "ssl_verify_cert": True,
        "ssl_verify_identity": True,
    }

DATABASE_URL = URL.create(
    "mysql+pymysql",
    username=config.DB_USER,
    password=config.DB_PASSWORD,
    host=config.DB_HOST,
    port=config.DB_PORT,
    database=config.DB_NAME,
    query={"charset": "utf8mb4"},
)

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
    pool_recycle=3600,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
