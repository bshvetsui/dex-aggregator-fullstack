import {
  Controller,
  Get,
  Put,
  Delete,
  Post,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  UserPreferencesService,
  UserPreferences,
} from './user-preferences.service';

@Controller('preferences')
export class UserPreferencesController {
  constructor(private readonly preferencesService: UserPreferencesService) {}

  @Get(':userId')
  getPreferences(@Param('userId') userId: string): UserPreferences {
    return this.preferencesService.getPreferences(userId);
  }

  @Put(':userId')
  updatePreferences(
    @Param('userId') userId: string,
    @Body() updates: Partial<UserPreferences>,
  ): UserPreferences {
    return this.preferencesService.updatePreferences(userId, updates);
  }

  @Put(':userId/notifications')
  updateNotifications(
    @Param('userId') userId: string,
    @Body() notifications: Partial<UserPreferences['notifications']>,
  ): UserPreferences {
    return this.preferencesService.updateNotificationPreferences(
      userId,
      notifications,
    );
  }

  @Put(':userId/display')
  updateDisplay(
    @Param('userId') userId: string,
    @Body() display: Partial<UserPreferences['display']>,
  ): UserPreferences {
    return this.preferencesService.updateDisplayPreferences(userId, display);
  }

  @Put(':userId/trading')
  updateTrading(
    @Param('userId') userId: string,
    @Body() trading: Partial<UserPreferences['trading']>,
  ): UserPreferences {
    return this.preferencesService.updateTradingPreferences(userId, trading);
  }

  @Put(':userId/privacy')
  updatePrivacy(
    @Param('userId') userId: string,
    @Body() privacy: Partial<UserPreferences['privacy']>,
  ): UserPreferences {
    return this.preferencesService.updatePrivacyPreferences(userId, privacy);
  }

  @Post(':userId/reset')
  @HttpCode(HttpStatus.OK)
  resetToDefaults(@Param('userId') userId: string): UserPreferences {
    return this.preferencesService.resetToDefaults(userId);
  }

  @Get(':userId/export')
  exportPreferences(@Param('userId') userId: string): { data: string } {
    const data = this.preferencesService.exportPreferences(userId);
    return { data };
  }

  @Post(':userId/import')
  importPreferences(
    @Param('userId') userId: string,
    @Body() body: { data: string },
  ): UserPreferences {
    return this.preferencesService.importPreferences(userId, body.data);
  }

  @Delete(':userId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deletePreferences(@Param('userId') userId: string): void {
    this.preferencesService.deletePreferences(userId);
  }
}
