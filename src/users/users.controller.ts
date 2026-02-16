import { Controller, Get, Body, Patch, Param, Delete, Post, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('profile')
    @ApiOperation({ summary: 'Get current user profile' })
    getProfile(@CurrentUser() user: any) {
        return this.usersService.getProfile(user.userId);
    }

    @Patch('profile')
    @ApiOperation({ summary: 'Update current user profile' })
    updateProfile(@CurrentUser() user: any, @Body() updateProfileDto: UpdateProfileDto) {
        return this.usersService.updateProfile(user.userId, updateProfileDto);
    }

    @Post('addresses')
    @ApiOperation({ summary: 'Add a new address' })
    addAddress(@CurrentUser() user: any, @Body() createAddressDto: CreateAddressDto) {
        return this.usersService.addAddress(user.userId, createAddressDto);
    }

    @Get('addresses')
    @ApiOperation({ summary: 'Get all addresses for current user' })
    getAddresses(@CurrentUser() user: any) {
        return this.usersService.getAddresses(user.userId);
    }

    @Patch('addresses/:id')
    @ApiOperation({ summary: 'Update an address' })
    updateAddress(
        @CurrentUser() user: any,
        @Param('id') addressId: string,
        @Body() updateAddressDto: UpdateAddressDto,
    ) {
        return this.usersService.updateAddress(user.userId, addressId, updateAddressDto);
    }

    @Delete('addresses/:id')
    @ApiOperation({ summary: 'Delete an address' })
    deleteAddress(@CurrentUser() user: any, @Param('id') addressId: string) {
        return this.usersService.deleteAddress(user.userId, addressId);
    }

    @Patch('addresses/:id/default')
    @ApiOperation({ summary: 'Set address as default' })
    setDefaultAddress(@CurrentUser() user: any, @Param('id') addressId: string) {
        return this.usersService.setDefaultAddress(user.userId, addressId);
    }
}
