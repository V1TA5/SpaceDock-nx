from sqlalchemy import create_engine, text
from sqlalchemy.orm import scoped_session, sessionmaker, declarative_base

from .config import _cfg

engine = create_engine(str(_cfg('connection-string')))  # type: ignore[arg-type]
db = scoped_session(sessionmaker(autocommit=False, autoflush=False, bind=engine))

Base = declarative_base()
Base.query = db.query_property()


def create_database() -> bool:
    """Create the database of the service using the preconfigured backend."""
    from sqlalchemy_utils import database_exists, create_database as sqla_create_db
    if not database_exists(engine.url):
        sqla_create_db(engine.url)
        return True
    return False


def drop_database() -> None:
    """Drop the database of the service from the preconfigured backend."""
    from sqlalchemy_utils import database_exists, drop_database as sqla_drop_db
    if database_exists(engine.url):
        sqla_drop_db(engine.url)


def create_tables() -> None:
    """
    Create database tables required for the service.
    For this to work the database already created.
    """
    # noinspection PyUnresolvedReferences
    from . import objects
    Base.metadata.create_all(engine)


def drop_tables() -> None:
    """Drop ORM tables before a deliberate development schema reset.

    ``mod`` and ``modversion`` have a circular foreign-key relationship:
    ``modversion.mod_id -> mod.id`` and ``mod.default_version_id ->
    modversion.id``. The latter is marked ``use_alter=True`` in the ORM so
    SQLAlchemy can create the cycle after both tables exist.

    Existing development databases may have been created before that
    constraint had the explicit name now present in the model (PostgreSQL
    generated a different name, or the constraint may not have been created
    yet). Calling ``MetaData.drop_all()`` directly then attempts to drop the
    model's named constraint and PostgreSQL errors if that name is absent.

    Drop the ``mod`` table first with PostgreSQL CASCADE. PostgreSQL removes
    constraints that reference it but leaves the other tables intact. The
    normal SQLAlchemy drop then removes the remaining ORM tables. This keeps
    the intentional force-reset workflow while handling both old and new
    local schema states.
    """
    # noinspection PyUnresolvedReferences
    from . import objects  # noqa: F401

    if engine.dialect.name == 'postgresql':
        mod_table = Base.metadata.tables.get('mod')
        if mod_table is not None:
            preparer = engine.dialect.identifier_preparer
            qualified_name = preparer.format_table(mod_table)
            with engine.begin() as connection:
                connection.execute(
                    text(f'DROP TABLE IF EXISTS {qualified_name} CASCADE')
                )

    Base.metadata.drop_all(engine)
