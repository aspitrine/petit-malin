import { CATEGORIES } from '../domain/categories';
import type { Category, CategoryId, GameDefinition } from '../domain/types';

export class GameCatalog {
  private readonly games: ReadonlyMap<string, GameDefinition>;

  constructor(
    games: readonly GameDefinition[],
    private readonly categories: readonly Category[] = CATEGORIES,
  ) {
    const map = new Map<string, GameDefinition>();
    for (const game of games) {
      if (map.has(game.id)) {
        throw new Error(`Duplicate game id: ${game.id}`);
      }
      if (!categories.some((category) => category.id === game.category)) {
        throw new Error(`Unknown category "${game.category}" for game ${game.id}`);
      }
      map.set(game.id, game);
    }
    this.games = map;
  }

  allGames(): GameDefinition[] {
    return [...this.games.values()];
  }

  findGame(id: string): GameDefinition | undefined {
    return this.games.get(id);
  }

  getGame(id: string): GameDefinition {
    const game = this.findGame(id);
    if (!game) {
      throw new Error(`Unknown game: ${id}`);
    }
    return game;
  }

  gamesIn(categoryId: CategoryId): GameDefinition[] {
    return this.allGames().filter((game) => game.category === categoryId);
  }

  findCategory(id: string): Category | undefined {
    return this.categories.find((category) => category.id === id);
  }

  /** Only categories that contain at least one game are shown to the child. */
  playableCategories(): Category[] {
    return this.categories.filter((category) => this.gamesIn(category.id).length > 0);
  }
}
