export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class APIValidator {
  static validateMovieId(id: any): ValidationResult {
    const errors: string[] = [];

    if (id === undefined || id === null) {
      errors.push('Movie ID is required');
    } else if (typeof id !== 'number' || id <= 0 || !Number.isInteger(id)) {
      errors.push('Movie ID must be a positive integer');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateTVShowId(id: any): ValidationResult {
    const errors: string[] = [];

    if (id === undefined || id === null) {
      errors.push('TV Show ID is required');
    } else if (typeof id !== 'number' || id <= 0 || !Number.isInteger(id)) {
      errors.push('TV Show ID must be a positive integer');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateSearchQuery(query: any): ValidationResult {
    const errors: string[] = [];

    if (!query || typeof query !== 'string') {
      errors.push('Search query is required and must be a string');
    } else if (query.trim().length === 0) {
      errors.push('Search query cannot be empty');
    } else if (query.length > 100) {
      errors.push('Search query cannot exceed 100 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateGenreId(genreId: any): ValidationResult {
    const errors: string[] = [];

    if (genreId === undefined || genreId === null) {
      errors.push('Genre ID is required');
    } else if (typeof genreId !== 'number' || genreId <= 0 || !Number.isInteger(genreId)) {
      errors.push('Genre ID must be a positive integer');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateImdbId(imdbId: any): ValidationResult {
    const errors: string[] = [];

    if (!imdbId || typeof imdbId !== 'string') {
      errors.push('IMDB ID is required and must be a string');
    } else if (!/^tt\d{7,8}$/.test(imdbId)) {
      errors.push('IMDB ID must be in format tt followed by 7-8 digits');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateSeasonEpisode(season: any, episode: any): ValidationResult {
    const errors: string[] = [];

    if (season === undefined || season === null) {
      errors.push('Season number is required');
    } else if (typeof season !== 'number' || season <= 0 || !Number.isInteger(season)) {
      errors.push('Season must be a positive integer');
    }

    if (episode === undefined || episode === null) {
      errors.push('Episode number is required');
    } else if (typeof episode !== 'number' || episode <= 0 || !Number.isInteger(episode)) {
      errors.push('Episode must be a positive integer');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateLeagueId(leagueId: any): ValidationResult {
    const errors: string[] = [];

    if (!leagueId || typeof leagueId !== 'string') {
      errors.push('League ID is required and must be a string');
    } else if (leagueId.length === 0) {
      errors.push('League ID cannot be empty');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validateArtistTrack(artist: any, track: any): ValidationResult {
    const errors: string[] = [];

    if (!artist || typeof artist !== 'string') {
      errors.push('Artist name is required and must be a string');
    } else if (artist.trim().length === 0) {
      errors.push('Artist name cannot be empty');
    } else if (artist.length > 100) {
      errors.push('Artist name cannot exceed 100 characters');
    }

    if (!track || typeof track !== 'string') {
      errors.push('Track name is required and must be a string');
    } else if (track.trim().length === 0) {
      errors.push('Track name cannot be empty');
    } else if (track.length > 100) {
      errors.push('Track name cannot exceed 100 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static sanitizeString(input: string): string {
    if (typeof input !== 'string') return '';

    // Remove potentially harmful characters and trim
    return input
      .replace(/[<>\"'&]/g, '') // Remove HTML characters
      .trim()
      .substring(0, 500); // Limit length
  }

  static validateEmail(email: any): ValidationResult {
    const errors: string[] = [];

    if (!email || typeof email !== 'string') {
      errors.push('Email is required and must be a string');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Email must be in valid format');
    } else if (email.length > 254) {
      errors.push('Email cannot exceed 254 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validatePassword(password: any): ValidationResult {
    const errors: string[] = [];

    if (!password || typeof password !== 'string') {
      errors.push('Password is required and must be a string');
    } else if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    } else if (password.length > 128) {
      errors.push('Password cannot exceed 128 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
