import { Injectable, Logger } from '@nestjs/common';

export interface UserPreferences {
  userId: string;
  defaultChainId: number;
  defaultSlippage: number;
  defaultDeadline: number;
  mevProtection: boolean;
  autoRouting: boolean;
  showTestnets: boolean;
  gasPreference: 'low' | 'medium' | 'high' | 'custom';
  customGasPrice?: number;
  notifications: {
    priceAlerts: boolean;
    transactionConfirmations: boolean;
    limitOrders: boolean;
    newsletter: boolean;
  };
  display: {
    theme: 'light' | 'dark' | 'auto';
    currency: 'USD' | 'EUR' | 'GBP' | 'JPY';
    language: 'en' | 'es' | 'fr' | 'de' | 'ja' | 'zh';
    compactMode: boolean;
  };
  trading: {
    confirmBeforeSwap: boolean;
    expertMode: boolean;
    showWarnings: boolean;
    autoApprove: boolean;
  };
  privacy: {
    shareAnalytics: boolean;
    publicProfile: boolean;
  };
  updatedAt: Date;
}

export const DEFAULT_PREFERENCES: Omit<UserPreferences, 'userId'> = {
  defaultChainId: 1,
  defaultSlippage: 0.5,
  defaultDeadline: 20,
  mevProtection: true,
  autoRouting: true,
  showTestnets: false,
  gasPreference: 'medium',
  notifications: {
    priceAlerts: true,
    transactionConfirmations: true,
    limitOrders: true,
    newsletter: false,
  },
  display: {
    theme: 'dark',
    currency: 'USD',
    language: 'en',
    compactMode: false,
  },
  trading: {
    confirmBeforeSwap: true,
    expertMode: false,
    showWarnings: true,
    autoApprove: false,
  },
  privacy: {
    shareAnalytics: true,
    publicProfile: false,
  },
  updatedAt: new Date(),
};

@Injectable()
export class UserPreferencesService {
  private readonly logger = new Logger(UserPreferencesService.name);
  private preferences: Map<string, UserPreferences> = new Map();

  getPreferences(userId: string): UserPreferences {
    if (!this.preferences.has(userId)) {
      const defaultPrefs: UserPreferences = {
        ...DEFAULT_PREFERENCES,
        userId,
        updatedAt: new Date(),
      };
      this.preferences.set(userId, defaultPrefs);
      this.logger.log(`Created default preferences for user ${userId}`);
    }

    return this.preferences.get(userId)!;
  }

  updatePreferences(
    userId: string,
    updates: Partial<UserPreferences>,
  ): UserPreferences {
    const current = this.getPreferences(userId);

    const updated: UserPreferences = {
      ...current,
      ...updates,
      userId, // Ensure userId cannot be changed
      updatedAt: new Date(),
    };

    this.preferences.set(userId, updated);
    this.logger.log(`Updated preferences for user ${userId}`);

    return updated;
  }

  updateNotificationPreferences(
    userId: string,
    notifications: Partial<UserPreferences['notifications']>,
  ): UserPreferences {
    const current = this.getPreferences(userId);

    return this.updatePreferences(userId, {
      notifications: {
        ...current.notifications,
        ...notifications,
      },
    });
  }

  updateDisplayPreferences(
    userId: string,
    display: Partial<UserPreferences['display']>,
  ): UserPreferences {
    const current = this.getPreferences(userId);

    return this.updatePreferences(userId, {
      display: {
        ...current.display,
        ...display,
      },
    });
  }

  updateTradingPreferences(
    userId: string,
    trading: Partial<UserPreferences['trading']>,
  ): UserPreferences {
    const current = this.getPreferences(userId);

    return this.updatePreferences(userId, {
      trading: {
        ...current.trading,
        ...trading,
      },
    });
  }

  updatePrivacyPreferences(
    userId: string,
    privacy: Partial<UserPreferences['privacy']>,
  ): UserPreferences {
    const current = this.getPreferences(userId);

    return this.updatePreferences(userId, {
      privacy: {
        ...current.privacy,
        ...privacy,
      },
    });
  }

  resetToDefaults(userId: string): UserPreferences {
    const defaultPrefs: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      userId,
      updatedAt: new Date(),
    };

    this.preferences.set(userId, defaultPrefs);
    this.logger.log(`Reset preferences to defaults for user ${userId}`);

    return defaultPrefs;
  }

  deletePreferences(userId: string): void {
    this.preferences.delete(userId);
    this.logger.log(`Deleted preferences for user ${userId}`);
  }

  exportPreferences(userId: string): string {
    const prefs = this.getPreferences(userId);
    return JSON.stringify(prefs, null, 2);
  }

  importPreferences(userId: string, data: string): UserPreferences {
    try {
      const imported = JSON.parse(data) as Partial<UserPreferences>;

      // Validate and merge with defaults
      const merged: UserPreferences = {
        ...DEFAULT_PREFERENCES,
        ...imported,
        userId, // Ensure userId is correct
        updatedAt: new Date(),
      };

      this.preferences.set(userId, merged);
      this.logger.log(`Imported preferences for user ${userId}`);

      return merged;
    } catch (error) {
      this.logger.error(`Error importing preferences: ${error.message}`);
      throw new Error('Invalid preferences data');
    }
  }
}
