#!/usr/bin/env python3

import os
import sys
import random
import shutil
import datetime
import urllib.request

from concurrent.futures import ThreadPoolExecutor

import click

from werkzeug.utils import secure_filename

from SpaceDock.config import site_logger, _cfg

from SpaceDock.database import (
    create_database,
    create_tables,
    drop_tables,
    drop_database,
    db,
    engine,
)


# ---------------------------------------------------------
# ALEMBIC
# ---------------------------------------------------------

def _get_alembic_config():
    if os.path.isfile('alembic.ini'):
        from alembic.config import Config
        return Config('alembic.ini')

    site_logger.error('Unable to locate alembic.ini')
    return None


# ---------------------------------------------------------
# CLI
# ---------------------------------------------------------

@click.group()
def cli():
    """Admin utilities for Spacedock"""


@cli.group('database')
def cli_db():
    """Handle service database"""


# ---------------------------------------------------------
# DATABASE WAIT
# ---------------------------------------------------------

@cli_db.command('wait')
def wait_database():
    from sqlalchemy import create_engine

    site_logger.info('Waiting for database to come online...')

    pg_engine = create_engine(engine.url)

    while True:
        try:
            connection = pg_engine.connect()

            site_logger.info(
                'Successfully connected to database'
            )

            connection.close()
            return

        except Exception as exc:
            from time import sleep

            site_logger.info(
                'Unable to connect to DB: %s',
                str(exc),
            )

            sleep(1)


# ---------------------------------------------------------
# DATABASE INITIALIZE
# ---------------------------------------------------------

@cli_db.command('initialize')
@click.option('--force', is_flag=True)
def initialize_database(force):
    """Create database, tables and stamp Alembic."""

    site_logger.info('Creating database...')

    created = create_database()

    if created:
        site_logger.info('Database created')

    if created or force:
        if force and not created:
            site_logger.warning(
                'Force enabled: dropping all ORM-managed tables before recreating them.'
            )
            drop_tables()

        create_tables()

        cfg = _get_alembic_config()

        if cfg is not None:
            from alembic import command

            command.stamp(cfg, 'head')

    site_logger.info('Done')


# ---------------------------------------------------------
# DATABASE MIGRATE
# ---------------------------------------------------------

@cli_db.command('migrate')
def migrate_database():
    """Migrate database if needed."""

    cfg = _get_alembic_config()

    if cfg is None:
        sys.exit(1)

    from alembic import command

    site_logger.info('Migrating database...')

    command.upgrade(cfg, 'head')

    site_logger.info('Done')


# ---------------------------------------------------------
# DATABASE DROP
# ---------------------------------------------------------

@cli_db.command('drop')
def drop_db():
    """Drop database."""

    site_logger.info('Dropping database...')

    drop_database()

    site_logger.info('Done')


# ---------------------------------------------------------
# DATABASE POPULATE
# ---------------------------------------------------------

@cli_db.command('populate')

@click.option('--num-users', type=int, default=50)

@click.option('--mods-per-user-min', type=int, default=0)
@click.option('--mods-per-user-max', type=int, default=3)

@click.option('--versions-per-mod-min', type=int, default=1)
@click.option('--versions-per-mod-max', type=int, default=3)

@click.option('--num-games-min', type=int, default=6)
@click.option('--num-games-max', type=int, default=12)

@click.option('--game-versions-min', type=int, default=1)
@click.option('--game-versions-max', type=int, default=3)

@click.option('--categories-per-game-min', type=int, default=1)
@click.option('--categories-per-game-max', type=int, default=3)

@click.option('--followers-per-mod-min', type=int, default=1)
@click.option('--followers-per-mod-max', type=int, default=5)

@click.option('--num-blog-posts', type=int, default=5)

@click.option('--seed', type=int, default=42)

@click.option('--test', is_flag=True)

def populate_database(
    num_users,
    mods_per_user_min,
    mods_per_user_max,
    versions_per_mod_min,
    versions_per_mod_max,
    num_games_min,
    num_games_max,
    game_versions_min,
    game_versions_max,
    categories_per_game_min,
    categories_per_game_max,
    followers_per_mod_min,
    followers_per_mod_max,
    num_blog_posts,
    seed,
    test,
):
    """Populate development or minimal automated test data."""

    from sqlalchemy import text

    site_logger.info('Resetting database tables...')

    tables = [
        'featured',
        'mod_followers',
        'modversion',
        'gameversion',
        'game_mod_category',
        'mod',
        'blog',
        'mod_category',
        'publisher',
        'game',
        'user',
    ]

    for table in tables:
        db.execute(
            text(
                f'TRUNCATE "{table}" RESTART IDENTITY CASCADE'
            )
        )

    db.commit()

    # -----------------------------------------------------
    # AUTOMATED TEST FIXTURES
    # -----------------------------------------------------

    if test:
        _populate_test_data()

        site_logger.info('Test data created')

        return

    # -----------------------------------------------------
    # IMPORTS
    # -----------------------------------------------------

    import bcrypt

    from faker import Faker

    from SpaceDock.objects import (
        User,
        Publisher,
        Game,
        GameVersion,
        Mod,
        ModVersion,
        ModCategory,
        GameModCategory,
        Featured,
        BlogPost,
        Following,
    )

    # -----------------------------------------------------
    # VALIDATE INPUT
    # -----------------------------------------------------

    if num_users < 1:
        raise click.BadParameter(
            'At least one user is required'
        )

    if mods_per_user_min < 0:
        raise click.BadParameter(
            'Minimum mods per user cannot be negative'
        )

    if mods_per_user_max < mods_per_user_min:
        raise click.BadParameter(
            'Invalid mods per user range'
        )

    if num_games_min < 1 or num_games_max < num_games_min:
        raise click.BadParameter(
            'Invalid game count range'
        )

    if versions_per_mod_min < 1:
        raise click.BadParameter(
            'At least one mod version is required'
        )

    if versions_per_mod_max < versions_per_mod_min:
        raise click.BadParameter(
            'Invalid mod version range'
        )

    if game_versions_min < 1:
        raise click.BadParameter(
            'At least one game version is required'
        )

    if game_versions_max < game_versions_min:
        raise click.BadParameter(
            'Invalid game version range'
        )

    if categories_per_game_min < 1:
        raise click.BadParameter(
            'At least one category per game is required'
        )

    if categories_per_game_max < categories_per_game_min:
        raise click.BadParameter(
            'Invalid category count range'
        )

    if followers_per_mod_min < 0:
        raise click.BadParameter(
            'Minimum followers cannot be negative'
        )

    if followers_per_mod_max < followers_per_mod_min:
        raise click.BadParameter(
            'Invalid follower count range'
        )

    if num_blog_posts < 0:
        raise click.BadParameter(
            'Number of blog posts cannot be negative'
        )

    # -----------------------------------------------------
    # RANDOM GENERATION
    # -----------------------------------------------------

    random.seed(seed)

    Faker.seed(seed)

    faker = Faker()

    oldest = datetime.datetime(2014, 1, 1)

    now = datetime.datetime.now()

    site_logger.info(
        'Population seed: %s',
        seed,
    )

    # -----------------------------------------------------
    # TIMELINE UTILITIES
    # -----------------------------------------------------

    def random_dates(count, start, end):
        """
        Generate globally unique, chronologically sorted
        timestamps inside a specified interval.
        """

        if count == 0:
            return []

        if count < 0:
            raise ValueError(
                'Negative timestamp count'
            )

        if start >= end:
            raise ValueError(
                'Invalid timestamp interval'
            )

        total_microseconds = int(
            (end - start).total_seconds() * 1_000_000
        )

        if count > total_microseconds + 1:
            raise ValueError(
                'Not enough unique timestamps'
            )

        values = sorted(
            random.sample(
                range(total_microseconds + 1),
                count,
            )
        )

        return [
            start + datetime.timedelta(
                microseconds=value
            )
            for value in values
        ]

    
    def allocate_dependent_dates(items, earliest_dates, start, end):
        """
        Allocate unique timestamps respecting each item's
        earliest permitted timestamp.

        Uses a guaranteed chronological schedule instead
        of random jumps that can exhaust the timeline.
        """

        if len(items) != len(earliest_dates):
            raise ValueError(
                'Items and earliest dates must have equal length'
            )

        count = len(items)

        if count == 0:
            return []

        if start >= end:
            raise ValueError(
                'Invalid allocation interval'
            )

        indexed = sorted(
            range(count),
            key=lambda index: earliest_dates[index],
        )

        # Find the latest earliest-date requirement.
        latest_earliest = max(earliest_dates)

        # Start allocation after all dependencies exist.
        allocation_start = max(
            start,
            latest_earliest,
        )

        total_microseconds = int(
            (end - allocation_start).total_seconds()
            * 1_000_000
        )

        if total_microseconds < count:
            raise RuntimeError(
                'Insufficient chronological space: '
                f'{count} timestamps required'
            )

        # Generate evenly distributed unique timestamps.
        step = total_microseconds // (count + 1)

        if step < 1:
            raise RuntimeError(
                'Insufficient timestamp resolution'
            )

        dates = []

        for position in range(count):

            offset = (position + 1) * step

            created = (
                allocation_start
                + datetime.timedelta(
                    microseconds=offset
                )
            )

            dates.append(created)

        allocated = [None] * count

        for index, created in zip(indexed, dates):

            if created < earliest_dates[index]:
                raise RuntimeError(
                    f"allocated {created} before earliest "
                    f"{earliest_dates[index]} for item {index}"
                )

            allocated[index] = created

        return allocated

    def validate_version_timeline(
        parent,
        versions,
        parent_name,
    ):
        """
        Validate that versions follow their parent's
        creation timestamp and each other.
        """

        ordered = sorted(
            versions,
            key=lambda version: version.created,
        )

        if not ordered:
            raise RuntimeError(
                f'{parent_name} has no versions'
            )

        if ordered[0].created != parent.created:
            raise RuntimeError(
                f'First version timestamp mismatch: {parent_name}'
            )

        for previous, current in zip(
            ordered,
            ordered[1:],
        ):
            if current.created <= previous.created:
                raise RuntimeError(
                    f'Non-chronological versions: {parent_name}'
                )

    # -----------------------------------------------------
    # IMAGE CACHE
    # -----------------------------------------------------

    IMAGE_CACHE_DIR = '/opt/spacedock/storage/image-cache'

    CACHE_SIZE = 300

    STORAGE_DIR = '/opt/spacedock/storage'

    def ensure_image_cache():
        """Ensure the shared image stockpile contains 300 images."""

        os.makedirs(
            IMAGE_CACHE_DIR,
            exist_ok=True,
        )

        existing = [
            filename
            for filename in os.listdir(IMAGE_CACHE_DIR)
            if filename.lower().endswith('.jpg')
            and os.path.getsize(
                os.path.join(
                    IMAGE_CACHE_DIR,
                    filename,
                )
            ) > 0
        ]

        if len(existing) >= CACHE_SIZE:
            site_logger.info(
                'Image cache ready: %s images',
                len(existing),
            )
            return

        site_logger.info(
            'Downloading missing cache images...'
        )

        def download_image(index):

            filename = f'cache-{index}.jpg'

            destination = os.path.join(
                IMAGE_CACHE_DIR,
                filename,
            )

            if os.path.exists(destination):
                if os.path.getsize(destination) > 0:
                    return True

            url = (
                f'https://picsum.photos/seed/cache-{index}/'
                '800/400.jpg'
            )

            try:
                request = urllib.request.Request(
                    url,
                    headers={
                        'User-Agent': 'SpaceDock-DevData'
                    },
                )

                with urllib.request.urlopen(
                    request,
                    timeout=45,
                ) as response:
                    data = response.read()

                if not data:
                    return False

                with open(destination, 'wb') as image_file:
                    image_file.write(data)

                return True

            except Exception as exc:

                site_logger.warning(
                    'Image download failed (%s): %s',
                    index,
                    exc,
                )

                return False

        indices = range(CACHE_SIZE)

        with ThreadPoolExecutor(
            max_workers=16
        ) as executor:

            list(
                executor.map(
                    download_image,
                    indices,
                )
            )

        cached = [
            filename
            for filename in os.listdir(IMAGE_CACHE_DIR)
            if filename.lower().endswith('.jpg')
            and os.path.getsize(
                os.path.join(
                    IMAGE_CACHE_DIR,
                    filename,
                )
            ) > 0
        ]

        if len(cached) < CACHE_SIZE:
            raise RuntimeError(
                f'Image cache incomplete: '
                f'{len(cached)}/{CACHE_SIZE}. '
                'Check network connectivity and retry.'
            )

        site_logger.info(
            'Image cache ready: %s images',
            len(cached),
        )

    def get_cached_image(destination):
        """Copy a random stockpile image to an entity."""

        os.makedirs(
            os.path.dirname(destination),
            exist_ok=True,
        )

        cached = [
            filename
            for filename in os.listdir(IMAGE_CACHE_DIR)
            if filename.lower().endswith('.jpg')
            and os.path.getsize(
                os.path.join(
                    IMAGE_CACHE_DIR,
                    filename,
                )
            ) > 0
        ]

        if not cached:
            raise RuntimeError(
                'Image cache is empty'
            )

        source = os.path.join(
            IMAGE_CACHE_DIR,
            random.choice(cached),
        )

        shutil.copy2(
            source,
            destination,
        )

    ensure_image_cache()

    # -----------------------------------------------------
    # USERS
    # -----------------------------------------------------

    site_logger.info('Creating users...')

    hashed_pw = bcrypt.hashpw(
        b'development',
        bcrypt.gensalt(),
    )

    user_dates = random_dates(
        num_users,
        oldest,
        now - datetime.timedelta(days=365),
    )

    users = []

    for i in range(num_users):

        username = f'user{i}'

        email = f'user{i}@example.com'

        if i == 0:
            username = 'admin'
            email = 'admin@example.com'

        elif i == 1:
            username = 'user'
            email = 'user@example.com'

        user = User(
            username=username,
            email=email,
            public=random.choice([
                True,
                False,
            ]),
        )

        user.password = hashed_pw.decode('utf-8')

        user.created = user_dates[i]

        if i == 0:
            user.admin = True

        users.append(user)

    db.add_all(users)

    db.commit()

    site_logger.info(
        'Created %s users',
        len(users),
    )

    # -----------------------------------------------------
    # USER PROFILE BACKGROUND IMAGES
    # -----------------------------------------------------

    site_logger.info(
        'Assigning user profile backgrounds...'
    )

    for user in users:

        bg_path = (
            f'users/{user.username}_{user.id}/background.jpg'
        )

        full_path = os.path.join(
            STORAGE_DIR,
            bg_path,
        )

        get_cached_image(full_path)

        user.backgroundMedia = bg_path

    db.commit()

    site_logger.info(
        'Assigned backgrounds to %s users',
        len(users),
    )

    # -----------------------------------------------------
    # PUBLISHERS
    # -----------------------------------------------------

    site_logger.info('Creating publishers...')

    publishers = [
        Publisher(
            name=faker.company()
        )
        for _ in range(10)
    ]

    db.add_all(publishers)

    db.commit()

    site_logger.info(
        'Created %s publishers',
        len(publishers),
    )

    # -----------------------------------------------------
    # GAMES
    # -----------------------------------------------------

    site_logger.info('Creating games...')

    num_games = random.randint(
        num_games_min,
        num_games_max,
    )

    game_dates = random_dates(
        num_games,
        oldest,
        now - datetime.timedelta(days=180),
    )

    games = []

    for i in range(num_games):

        name = (
            f'{faker.word().capitalize()} '
            f'{faker.word().capitalize()}'
        )

        short = (
            name.lower().replace(' ', '-')
            + f'-{random.randint(1000, 9999)}'
        )

        game = Game(
            name=name,
            publisher_id=publishers[
                i % len(publishers)
            ].id,
            short=short,
            active=True,
        )

        game.created = game_dates[i]

        game.updated = game.created

        games.append(game)

    db.add_all(games)

    db.commit()

    site_logger.info(
        'Created %s games',
        len(games),
    )

    # -----------------------------------------------------
    # GAME THUMBNAIL AND BACKGROUND IMAGES
    # -----------------------------------------------------

    site_logger.info('Assigning game images...')

    for game in games:

        thumbnail_path = (
            f'games/{game.short}/thumbnail.jpg'
        )

        background_path = (
            f'games/{game.short}/background.jpg'
        )

        get_cached_image(
            os.path.join(
                STORAGE_DIR,
                thumbnail_path,
            )
        )

        get_cached_image(
            os.path.join(
                STORAGE_DIR,
                background_path,
            )
        )

        game.thumbnail = thumbnail_path

        game.background = background_path

    db.commit()

    site_logger.info(
        'Assigned thumbnail and background to %s games',
        len(games),
    )

    # -----------------------------------------------------
    # GAME VERSIONS
    #
    # First version shares the game's creation timestamp.
    # Additional versions must be newer than the game.
    # All additional versions are globally unique.
    # -----------------------------------------------------

    site_logger.info('Creating game versions...')

    game_version_counts = {
        game.id: random.randint(
            game_versions_min,
            game_versions_max,
        )
        for game in games
    }

    all_game_versions = []

    additional_game_versions = []

    additional_game_version_dates = []

    for game in games:

        count = game_version_counts[game.id]

        # First game version shares game.created.
        first_version = GameVersion(
            friendly_version='0.0.0',
            game_id=game.id,
        )

        first_version.created = game.created

        all_game_versions.append(first_version)

        # Additional versions need their own timestamps.
        for version_index in range(1, count):

            major = version_index // 10

            minor = version_index % 10

            version = GameVersion(
                friendly_version=(
                    f'{major}.{minor}.0'
                ),
                game_id=game.id,
            )

            additional_game_versions.append(
                version
            )

            additional_game_version_dates.append(
                (
                    game.created
                    + datetime.timedelta(
                        microseconds=1
                    )
                )
            )

    # Allocate unique timestamps to all additional
    # game versions while respecting each game's age.

    allocated_game_dates = allocate_dependent_dates(
        additional_game_versions,
        additional_game_version_dates,
        oldest,
        now,
    )

    for version, created in zip(
        additional_game_versions,
        allocated_game_dates,
    ):

        version.created = created

        all_game_versions.append(version)

    db.add_all(all_game_versions)

    db.commit()

    site_logger.info(
        'Created %s game versions',
        len(all_game_versions),
    )

    # -----------------------------------------------------
    # GAME VERSION VALIDATION
    # -----------------------------------------------------

    for game in games:

        versions = sorted(
            [
                version
                for version in all_game_versions
                if version.game_id == game.id
            ],
            key=lambda version: version.created,
        )

        if not versions:
            raise RuntimeError(
                f'Game has no versions: {game.name}'
            )

        if versions[0].created != game.created:
            raise RuntimeError(
                f'First game version date mismatch: {game.name}'
            )

        for previous, current in zip(
            versions,
            versions[1:],
        ):

            if current.created <= previous.created:
                raise RuntimeError(
                    f'Game versions not chronological: {game.name}'
                )

    # -----------------------------------------------------
    # GAME CATEGORY RECORDS
    # -----------------------------------------------------

    site_logger.info('Creating game categories...')

    all_categories = []

    game_category_data = []

    for game in games:

        count = random.randint(
            categories_per_game_min,
            categories_per_game_max,
        )

        for _ in range(count):

            category_name = faker.word().capitalize()

            category = ModCategory(
                name=category_name,
                stub=category_name.lower().replace(
                    ' ',
                    '-',
                ),
            )

            all_categories.append(category)

            game_category_data.append(
                (
                    game,
                    category,
                )
            )

    db.add_all(all_categories)

    db.commit()

    category_links = []

    for game, category in game_category_data:

        category_links.append(
            GameModCategory(
                game_id=game.id,
                category_id=category.id,
                default=True,
                enabled=True,
            )
        )

    db.add_all(category_links)

    db.commit()

    site_logger.info(
        'Created %s categories',
        len(all_categories),
    )

    site_logger.info(
        'Created %s game category links',
        len(category_links),
    )

    # -----------------------------------------------------
    # PREPARE GAME VERSION LOOKUP
    # -----------------------------------------------------

    game_versions_by_game = {}

    for game in games:

        versions = [
            version
            for version in all_game_versions
            if version.game_id == game.id
        ]

        versions.sort(
            key=lambda version: version.created
        )

        game_versions_by_game[game.id] = versions

    # -----------------------------------------------------
    # MODS
    # -----------------------------------------------------

    site_logger.info('Building mods...')

    mods_data = []

    # Guarantee at least 12 mods per category.
    for game in games:

        game_categories = [
            category
            for linked_game, category in game_category_data
            if linked_game.id == game.id
        ]

        for category in game_categories:

            for _ in range(12):

                owner = random.choice(users)

                mods_data.append({
                    'user': owner,
                    'game': game,
                    'category': category,
                })

    # Add additional random mods per user.
    for user in users:

        count = random.randint(
            mods_per_user_min,
            mods_per_user_max,
        )

        for _ in range(count):

            game = random.choice(games)

            game_categories = [
                category
                for linked_game, category in game_category_data
                if linked_game.id == game.id
            ]

            mods_data.append({
                'user': user,
                'game': game,
                'category': random.choice(
                    game_categories
                ),
            })

    random.shuffle(mods_data)

    site_logger.info(
        'Preparing %s mods...',
        len(mods_data),
    )

    # -----------------------------------------------------
    # MOD TIMESTAMP DEPENDENCIES
    #
    # A mod can only exist after:
    # 1. Its owner exists.
    # 2. Its game exists.
    # 3. Its first game version exists.
    # -----------------------------------------------------

    mod_earliest_dates = []

    for mod_data in mods_data:

        user = mod_data['user']

        game = mod_data['game']

        game_versions = game_versions_by_game[
            game.id
        ]

        if not game_versions:
            raise RuntimeError(
                f'No game versions for {game.name}'
            )

        first_game_version = game_versions[0]
        db.refresh(user)
        earliest = max(
            user.created,
            game.created,
            first_game_version.created,
        )

        mod_earliest_dates.append(
            earliest
        )

    # -----------------------------------------------------
    # ALLOCATE MOD CREATION TIMESTAMPS
    #
    # Every mod receives a unique timestamp.
    # Every timestamp respects all parent dependencies.
    # -----------------------------------------------------

    mod_timestamps = allocate_dependent_dates(
        mods_data,
        mod_earliest_dates,
        oldest,
        now,
    )

    for index, mod_data in enumerate(mods_data):

        created = mod_timestamps[index]

        mod_data['created'] = created

        user = mod_data['user']

        game = mod_data['game']

        first_game_version = (
            game_versions_by_game[game.id][0]
        )

        if created <= user.created:
            raise RuntimeError(
                'Mod predates its owner'
            )

        if created <= game.created:
            raise RuntimeError(
                'Mod predates its game'
            )

        if created < first_game_version.created:
            raise RuntimeError(
                'Mod predates first game version'
            )

    site_logger.info(
        'Allocated %s valid mod timestamps',
        len(mod_timestamps),
    )

    # -----------------------------------------------------
    # INSERT MODS
    # -----------------------------------------------------

    site_logger.info('Creating mod records...')

    mod_objects = []

    for index, mod_data in enumerate(mods_data):

        mod = Mod(
            name=f'Mod_{index + 1}_{faker.word()}',
            user_id=mod_data['user'].id,
            game_id=mod_data['game'].id,
        )

        mod.description = faker.paragraph()

        mod.short_description = faker.sentence()

        mod.license = random.choice([
            'CC BY-SA 4.0',
            'MIT',
            'GPL-3.0',
        ])

        mod.homepage = faker.url()

        mod.published = True

        mod.created = mod_data['created']

        mod.updated = mod.created + datetime.timedelta(
            seconds=random.randint(
                1,
                86400 * 30,
            )
        )

        mod.category_id = mod_data['category'].id

        mod_objects.append(mod)

    db.add_all(mod_objects)

    db.commit()

    site_logger.info(
        'Created %s mods',
        len(mod_objects),
    )

    # -----------------------------------------------------
    # MOD BACKGROUND AND THUMBNAIL IMAGES
    # -----------------------------------------------------

    site_logger.info('Assigning mod images...')

    for mod in mod_objects:

        base_path = mod.base_path()

        background_path = os.path.join(
            base_path,
            'background.jpg',
        )

        thumbnail_path = os.path.join(
            base_path,
            'thumbnail.jpg',
        )

        get_cached_image(
            os.path.join(
                STORAGE_DIR,
                background_path,
            )
        )

        get_cached_image(
            os.path.join(
                STORAGE_DIR,
                thumbnail_path,
            )
        )

        mod.background = background_path

        mod.thumbnail = thumbnail_path

    db.commit()

    site_logger.info(
        'Assigned background and thumbnail to %s mods',
        len(mod_objects),
    )

 
 
    # -----------------------------------------------------
    # MOD VERSIONS
    #
    # First version shares mod.created.
    # Additional versions receive globally unique timestamps.
    # Every version must reference a game version
    # that existed at its release timestamp.
    # -----------------------------------------------------

    site_logger.info('Creating mod versions...')

    all_mod_versions = []

    additional_mod_versions = []
    additional_mod_version_data = []
    additional_mod_version_dates = []

    # -----------------------------------------------------
    # PREPARE MOD VERSION COUNTS
    # -----------------------------------------------------

    mod_version_counts = {}

    for mod in mod_objects:

        mod_version_counts[mod.id] = random.randint(
            versions_per_mod_min,
            versions_per_mod_max,
        )

    # -----------------------------------------------------
    # FIRST VERSIONS
    #
    # First mod version shares mod.created.
    # -----------------------------------------------------

    for mod in mod_objects:

        game_versions = game_versions_by_game[
            mod.game_id
        ]

        if not game_versions:
            raise RuntimeError(
                f'No game versions for mod {mod.name}'
            )

        first_game_versions = [
            version
            for version in game_versions
            if version.created <= mod.created
        ]

        if not first_game_versions:
            raise RuntimeError(
                f'No compatible game version for {mod.name}'
            )

        game_version = random.choice(
            first_game_versions
        )

        version = ModVersion(
            friendly_version='0.0.0',
            gameversion_id=game_version.id,
            mod_id=mod.id,
            changelog=faker.paragraph(),
        )

        version.created = mod.created

        version.download_size = random.randint(
            10240,
            1048576,
        )

        all_mod_versions.append(version)

    # -----------------------------------------------------
    # ADDITIONAL MOD VERSIONS
    #
    # Allocate globally unique timestamps.
    # Every additional version must be newer than
    # its parent mod and remain within the timeline.
    # -----------------------------------------------------

    for mod in mod_objects:

        count = mod_version_counts[mod.id]

        for version_index in range(1, count):

            additional_mod_versions.append(
                (
                    mod,
                    version_index,
                )
            )

            additional_mod_version_dates.append(
                mod.created
                + datetime.timedelta(microseconds=1)
            )

    # Allocate globally unique timestamps while respecting
    # each mod's creation date.

    if additional_mod_versions:

        allocated_dates = allocate_dependent_dates(
            additional_mod_versions,
            additional_mod_version_dates,
            oldest,
            now,
        )

        for (mod, version_index), created in zip(
            additional_mod_versions,
            allocated_dates,
        ):

            if created <= mod.created:
                raise RuntimeError(
                    f'Mod version predates mod: {mod.name}'
                )

            game_versions = game_versions_by_game[
                mod.game_id
            ]

            available_game_versions = [
                game_version
                for game_version in game_versions
                if game_version.created <= created
            ]

            if not available_game_versions:
                raise RuntimeError(
                    'No compatible game version exists '
                    f'for {mod.name} at {created}'
                )

            game_version = random.choice(
                available_game_versions
            )

            major = version_index // 10
            minor = version_index % 10
            patch = random.randint(0, 9)

            version = ModVersion(
                friendly_version=(
                    f'{major}.{minor}.{patch}'
                ),
                gameversion_id=game_version.id,
                mod_id=mod.id,
                changelog=faker.paragraph(),
            )

            version.created = created

            version.download_size = random.randint(
                10240,
                1048576,
            )

            all_mod_versions.append(version)

    # -----------------------------------------------------
    # INSERT MOD VERSIONS
    # -----------------------------------------------------

    db.add_all(all_mod_versions)

    db.commit()

    site_logger.info(
        'Created %s mod versions',
        len(all_mod_versions),
    )

    # -----------------------------------------------------
    # MOD VERSION VALIDATION
    # -----------------------------------------------------

    for mod in mod_objects:

        versions = sorted(
            [
                version
                for version in all_mod_versions
                if version.mod_id == mod.id
            ],
            key=lambda version: version.created,
        )

        if not versions:
            raise RuntimeError(
                f'Mod has no versions: {mod.name}'
            )

        if versions[0].created != mod.created:
            raise RuntimeError(
                f'First mod version date mismatch: {mod.name}'
            )

        for previous, current in zip(
            versions,
            versions[1:],
        ):

            if current.created <= previous.created:
                raise RuntimeError(
                    f'Mod versions not chronological: {mod.name}'
                )

        # Validate game-version compatibility.

        for version in versions:

            compatible = [
                game_version
                for game_version in game_versions_by_game[
                    mod.game_id
                ]
                if (
                    game_version.id == version.gameversion_id
                    and game_version.created <= version.created
                )
            ]

            if not compatible:
                raise RuntimeError(
                    'Mod version references a game version '
                    f'created in the future: {mod.name}'
                )

    # -----------------------------------------------------
    # GLOBAL ADDITIONAL VERSION TIMESTAMP VALIDATION
    # -----------------------------------------------------

    additional_dates = [
        version.created
        for version in all_mod_versions
        if version.created != next(
            mod.created
            for mod in mod_objects
            if mod.id == version.mod_id
        )
    ]

    if len(additional_dates) != len(set(additional_dates)):
        raise RuntimeError(
            'Duplicate additional mod version timestamps'
        )

    site_logger.info(
        'All mod version timelines validated'
    )


    # -----------------------------------------------------
    # FOLLOWERS
    # -----------------------------------------------------

    site_logger.info('Creating followers...')

    all_followings = []

    for mod in mod_objects:

        count = random.randint(
            followers_per_mod_min,
            followers_per_mod_max,
        )

        eligible_users = [
            user
            for user in users
            if user.id != mod.user_id
        ]

        followers = random.sample(
            eligible_users,
            min(
                count,
                len(eligible_users),
            ),
        )

        for follower in followers:

            all_followings.append(
                Following(
                    mod=mod,
                    user=follower,
                )
            )

    db.add_all(all_followings)

    db.commit()

    site_logger.info(
        'Created %s followers',
        len(all_followings),
    )

    # -----------------------------------------------------
    # FEATURED MODS
    # -----------------------------------------------------

    site_logger.info('Creating featured mods...')

    featured = []

    priority = 0

    for game in games:

        game_mods = [
            mod
            for mod in mod_objects
            if mod.game_id == game.id
        ]

        for mod in game_mods[:3]:

            featured.append(
                Featured(
                    mod_id=mod.id,
                    priority=priority,
                )
            )

            priority += 1

    db.add_all(featured)

    db.commit()

    site_logger.info(
        'Created %s featured mods',
        len(featured),
    )

    # -----------------------------------------------------
    # BLOG POSTS
    # -----------------------------------------------------

    site_logger.info('Creating blog posts...')

    posts = [
        BlogPost(
            title=faker.sentence(),
            text=faker.text(),
        )
        for _ in range(num_blog_posts)
    ]

    db.add_all(posts)

    db.commit()

    site_logger.info(
        'Created %s blog posts',
        len(posts),
    )

    # -----------------------------------------------------
    # TIMELINE VALIDATION
    # -----------------------------------------------------

    site_logger.info(
        'Validating creation timelines...'
    )

    # -----------------------------------------------------
    # USERS
    # -----------------------------------------------------

    for user in users:

        if not user.created:
            raise RuntimeError(
                f'User missing creation date: {user.username}'
            )

        for mod in user.mods:

            if mod.created <= user.created:
                raise RuntimeError(
                    f'Invalid user/mod timeline: {user.username}'
                )

    # -----------------------------------------------------
    # GAMES AND GAME VERSIONS
    # -----------------------------------------------------

    for game in games:

        if not game.created:
            raise RuntimeError(
                f'Game missing creation date: {game.name}'
            )

        versions = game_versions_by_game[game.id]

        if not versions:
            raise RuntimeError(
                f'Game has no versions: {game.name}'
            )

        if versions[0].created != game.created:
            raise RuntimeError(
                f'First game version date mismatch: {game.name}'
            )

        for version in versions:

            if version.created < game.created:
                raise RuntimeError(
                    f'Game version predates game: {game.name}'
                )

        for previous, current in zip(
            versions,
            versions[1:],
        ):

            if current.created <= previous.created:
                raise RuntimeError(
                    f'Game versions not chronological: {game.name}'
                )

    # -----------------------------------------------------
    # MODS AND MOD VERSIONS
    # -----------------------------------------------------

    for mod in mod_objects:

        if mod.created <= mod.user.created:
            raise RuntimeError(
                f'Mod predates owner: {mod.name}'
            )

        if mod.created <= mod.game.created:
            raise RuntimeError(
                f'Mod predates game: {mod.name}'
            )

        game_versions = game_versions_by_game[
            mod.game_id
        ]

        if mod.created < game_versions[0].created:
            raise RuntimeError(
                f'Mod predates first game version: {mod.name}'
            )

        versions = sorted(
            mod.versions,
            key=lambda version: version.created,
        )

        if not versions:
            raise RuntimeError(
                f'Mod has no versions: {mod.name}'
            )

        if versions[0].created != mod.created:
            raise RuntimeError(
                f'First mod version date mismatch: {mod.name}'
            )

        for previous, current in zip(
            versions,
            versions[1:],
        ):

            if current.created <= previous.created:
                raise RuntimeError(
                    f'Mod versions not chronological: {mod.name}'
                )

        for version in versions:

            matching_game_versions = [
                game_version
                for game_version in game_versions
                if game_version.id == version.gameversion_id
            ]

            if not matching_game_versions:
                raise RuntimeError(
                    f'Invalid game version reference: {mod.name}'
                )

            game_version = matching_game_versions[0]

            if game_version.created > version.created:
                raise RuntimeError(
                    f'Mod version uses future game version: '
                    f'{mod.name}'
                )

    # -----------------------------------------------------
    # GLOBAL MOD TIMESTAMP VALIDATION
    # -----------------------------------------------------

    if len(mod_timestamps) != len(set(mod_timestamps)):
        raise RuntimeError(
            'Duplicate mod creation timestamps detected'
        )

    # -----------------------------------------------------
    # IMAGE VALIDATION
    # -----------------------------------------------------

    site_logger.info(
        'Validating cached images...'
    )

    for user in users:

        if not user.backgroundMedia:
            raise RuntimeError(
                f'Missing user image: {user.username}'
            )

        path = os.path.join(
            STORAGE_DIR,
            user.backgroundMedia,
        )

        if not os.path.isfile(path):
            raise RuntimeError(
                f'User image missing on disk: {path}'
            )

    for game in games:

        for image_path in (
            game.thumbnail,
            game.background,
        ):

            if not image_path:
                raise RuntimeError(
                    f'Missing game image: {game.name}'
                )

            path = os.path.join(
                STORAGE_DIR,
                image_path,
            )

            if not os.path.isfile(path):
                raise RuntimeError(
                    f'Game image missing on disk: {path}'
                )

    for mod in mod_objects:

        for image_path in (
            mod.thumbnail,
            mod.background,
        ):

            if not image_path:
                raise RuntimeError(
                    f'Missing mod image: {mod.name}'
                )

            path = os.path.join(
                STORAGE_DIR,
                image_path,
            )

            if not os.path.isfile(path):
                raise RuntimeError(
                    f'Mod image missing on disk: {path}'
                )

    site_logger.info(
        'All image checks passed'
    )

    # -----------------------------------------------------
    # FINAL STATISTICS
    # -----------------------------------------------------

    site_logger.info(
        'Development data population complete'
    )

    site_logger.info(
        'Users: %s | Games: %s | Mods: %s',
        len(users),
        len(games),
        len(mod_objects),
    )

    site_logger.info(
        'Game versions: %s | Mod versions: %s',
        len(all_game_versions),
        len(all_mod_versions),
    )


# ---------------------------------------------------------
# AUTOMATED TEST DATA
#
# Keep separate from Faker development generation.
# ---------------------------------------------------------

def _populate_test_data():

    from SpaceDock.objects import (
        User,
        Publisher,
        Game,
        GameVersion,
    )

    import bcrypt

    hashed_pw = bcrypt.hashpw(
        b'development',
        bcrypt.gensalt(),
    )

    # -----------------------------------------------------
    # ADMIN USER
    # -----------------------------------------------------

    if not User.query.filter(
        User.username.ilike('admin')
    ).first():

        admin = User(
            username='admin',
            email='admin@example.com',
            admin=True,
            public=True,
        )

        admin.password = hashed_pw.decode('utf-8')

        db.add(admin)

        db.commit()

        site_logger.info(
            'Created admin user'
        )

    # -----------------------------------------------------
    # NORMAL USER
    # -----------------------------------------------------

    if not User.query.filter(
        User.username.ilike('user')
    ).first():

        user = User(
            username='user',
            email='user@example.com',
            public=True,
        )

        user.password = hashed_pw.decode('utf-8')

        db.add(user)

        db.commit()

        site_logger.info(
            'Created normal user'
        )

    # -----------------------------------------------------
    # PUBLISHER
    # -----------------------------------------------------

    if not Publisher.query.first():

        publisher = Publisher(
            name='Squad'
        )

        db.add(publisher)

        db.commit()

    # -----------------------------------------------------
    # GAME
    # -----------------------------------------------------

    if not Game.query.first():

        publisher = Publisher.query.first()

        game = Game(
            name='Kerbal Space Program',
            publisher_id=publisher.id,
            short='kerbal-space-program',
        )

        game.active = True

        db.add(game)

        db.commit()

    # -----------------------------------------------------
    # GAME VERSION
    # -----------------------------------------------------

    if not GameVersion.query.first():

        game = Game.query.first()

        version = GameVersion(
            friendly_version='1.0',
            game_id=game.id,
        )

        version.created = game.created

        db.add(version)

        db.commit()

    site_logger.info(
        'Automated test fixtures ready'
    )


# ---------------------------------------------------------
# CREATE USER
# ---------------------------------------------------------

@cli_db.command('create-user')

@click.argument('username')

@click.option('--email', default='')

@click.option('--password', default='')

@click.option('--admin', is_flag=True)

@click.option('--public', is_flag=True)

def create_user(
    username,
    email,
    password,
    admin,
    public,
):

    from SpaceDock.objects import User

    existing = User.query.filter(
        User.username.ilike(username)
    ).first()

    if existing:

        site_logger.info(
            'User %s already exists, skipping',
            username,
        )

        return

    user = User(
        username=username,
        email=email,
        admin=admin,
        public=public,
    )

    if password:
        user.set_password(password)

    db.add(user)

    db.commit()

    site_logger.info(
        'User created: %s',
        username,
    )


# ---------------------------------------------------------
# UPDATE USER
# ---------------------------------------------------------

@cli_db.command('update-user')

@click.argument('username')

@click.option('--email', default=None)

@click.option('--password', default=None)

@click.option('--admin', is_flag=True)

@click.option('--public', is_flag=True)

def update_user(
    username,
    email,
    password,
    admin,
    public,
):

    from SpaceDock.objects import User

    user = User.query.filter(
        User.username.ilike(username)
    ).first()

    if not user:

        site_logger.error(
            'User %s not found',
            username,
        )

        sys.exit(1)

    if email is not None:
        user.email = email

    if password is not None:
        user.set_password(password)

    if admin:
        user.admin = True

    if public:
        user.public = True

    db.commit()

    site_logger.info(
        'Updated user: %s',
        username,
    )


# ---------------------------------------------------------
# ENTRY POINT
# ---------------------------------------------------------

if __name__ == '__main__':
    cli()
