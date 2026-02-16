import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { User, Address } from '@prisma/client';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async create(createUserDto: CreateUserDto): Promise<User> {
        const existingUser = await this.prisma.user.findFirst({
            where: {
                OR: [{ email: createUserDto.email }, { phone: createUserDto.phone }],
            },
        });

        if (existingUser) {
            throw new ConflictException('User with this email or phone already exists');
        }

        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

        return this.prisma.user.create({
            data: {
                ...createUserDto,
                password: hashedPassword,
            },
        });
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async findById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }

    // Safe method for returning user profile to frontend without password
    async getProfile(userId: string): Promise<Omit<User, 'password'> | null> {
        const user = await this.findById(userId);
        if (!user) return null;
        const { password, ...result } = user;
        return result;
    }

    async updateRefreshToken(userId: string, refreshToken: string | null) {
        const hashedRefreshToken = refreshToken ? await bcrypt.hash(refreshToken, 10) : null;
        return this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: hashedRefreshToken },
        });
    }

    async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<Omit<User, 'password'>> {
        try {
            const { password, ...result } = await this.prisma.user.update({
                where: { id: userId },
                data: updateProfileDto,
            });
            return result;
        } catch (error) {
            if (error.code === 'P2002') {
                throw new ConflictException('Email or phone number already in use');
            }
            throw error;
        }
    }

    async addAddress(userId: string, createAddressDto: CreateAddressDto): Promise<Address> {
        const addressCount = await this.prisma.address.count({
            where: { userId },
        });

        if (addressCount >= 10) {
            throw new ConflictException('You have reached the maximum limit of 10 addresses');
        }

        if (createAddressDto.isDefault) {
            await this.prisma.address.updateMany({
                where: { userId, isDefault: true },
                data: { isDefault: false },
            });
        }

        return this.prisma.address.create({
            data: { ...createAddressDto, userId },
        });
    }

    async getAddresses(userId: string): Promise<Address[]> {
        return this.prisma.address.findMany({
            where: { userId },
            orderBy: { isDefault: 'desc' },
        });
    }

    async getAddress(userId: string, addressId: string): Promise<Address | null> {
        return this.prisma.address.findFirst({
            where: { id: addressId, userId },
        });
    }

    async updateAddress(userId: string, addressId: string, updateAddressDto: UpdateAddressDto): Promise<Address> {
        const address = await this.getAddress(userId, addressId);
        if (!address) throw new NotFoundException('Address not found');

        if (updateAddressDto.isDefault) {
            await this.prisma.address.updateMany({
                where: { userId, isDefault: true },
                data: { isDefault: false },
            });
        }

        return this.prisma.address.update({
            where: { id: addressId },
            data: updateAddressDto,
        });
    }

    async deleteAddress(userId: string, addressId: string): Promise<Address> {
        const address = await this.getAddress(userId, addressId);
        if (!address) throw new NotFoundException('Address not found');

        return this.prisma.address.delete({
            where: { id: addressId },
        });
    }

    async setDefaultAddress(userId: string, addressId: string): Promise<Address> {
        const address = await this.getAddress(userId, addressId);
        if (!address) throw new NotFoundException('Address not found');

        await this.prisma.address.updateMany({
            where: { userId, isDefault: true },
            data: { isDefault: false },
        });

        return this.prisma.address.update({
            where: { id: addressId },
            data: { isDefault: true },
        });
    }
}
