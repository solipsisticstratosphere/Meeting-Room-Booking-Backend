import { Controller, Get, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from './entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id/bookings')
  getUserBookings(
    @Param('id', ParseIntPipe) userId: number,
    @CurrentUser() currentUser: User,
  ) {
    return this.usersService.getUserBookings(userId, currentUser);
  }
}
