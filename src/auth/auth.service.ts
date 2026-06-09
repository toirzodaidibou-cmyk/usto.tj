import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService, User } from '../users/users.service';
import { MastersService } from '../masters/masters.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly mastersService: MastersService,
    private readonly jwtService: JwtService,
  ) {}

  async registerClient(data: {
    firstName: string;
    lastName: string;
    phone: string;
    city: string;
    password?: string;
  }): Promise<{ user: User; token: string }> {
    const fullName = `${data.firstName} ${data.lastName}`;
    const user = await this.usersService.create({
      firstName: data.firstName,
      lastName: data.lastName,
      fullName,
      phone: data.phone,
      role: 'client',
      city: data.city,
    });

    const payload = { sub: String(user._id || user.id), role: user.role };
    const token = this.jwtService.sign(payload);

    return { user, token };
  }

  async registerMaster(data: {
    firstName: string;
    lastName: string;
    phone: string;
    profession: string;
    experience: string;
    city: string;
    passportPhoto: string;
    avatar?: string;
    selfiePhoto?: string;
    address?: string;
    instagram?: string;
    telegram?: string;
    whatsapp?: string;
  }): Promise<{ user: User; token: string }> {
    const fullName = `${data.firstName} ${data.lastName}`;
    const user = await this.usersService.create({
      firstName: data.firstName,
      lastName: data.lastName,
      fullName,
      phone: data.phone,
      role: 'master',
      city: data.city,
      avatar: data.avatar || '',
      passportPhoto: data.passportPhoto,
      selfiePhoto: data.selfiePhoto || '',
      verificationStatus: 'pending',
    });

    const userId = String(user._id || user.id);

    // Create associated master details — starts as PENDING verification
    await this.mastersService.create({
      userId,
      profession: data.profession,
      experience: data.experience + " сол",
      bio: "Салом! Ман устои ботаҷриба дар соҳаи худам ҳастам. Ба кори худ кафолат медиҳам.",
      workType: "Кор дар устохона",
      workingHours: "Дӯш - Шан, 09:00 - 18:00",
      Instagram: data.instagram || "",
      Telegram: data.telegram || "",
      WhatsApp: data.whatsapp || "",
      address: data.address || "",
      trustScore: 0,
      completedJobs: 0,
      rating: "0.0",
      reviewsCount: 0,
      followers: 0,
      complaintsResolved: "0%",
      responseTime: "Муайян нашудааст",
      isVerified: false,
      verificationStatus: "pending",
    });

    const payload = { sub: userId, role: user.role };
    const token = this.jwtService.sign(payload);

    return { user, token };
  }

  async login(phone: string): Promise<{ user: User; token: string }> {
    let user = await this.usersService.findByPhone(phone);
    if (!user) {
      // If user does not exist, automatically register them as a default master for ease of testing!
      user = await this.usersService.create({
        firstName: 'Усто',
        lastName: 'UstoTJ',
        fullName: 'Усто UstoTJ',
        phone,
        role: 'master',
        city: 'Душанбе',
      });
      const userId = String(user._id || user.id);
      await this.mastersService.create({
        userId,
        profession: 'Устои мошин',
        experience: '5 сол',
        bio: 'Салом! Ман устои ботаҷриба дар соҳаи худам ҳастам. Ба кори худ кафолат медиҳам.',
        workType: 'Устохона + Кор дар берун',
        workingHours: 'Дӯш - Шан, 09:00 - 18:00',
        Instagram: '',
        Telegram: '',
        WhatsApp: '',
        address: 'н. Сино, назди Автовокзал',
        trustScore: 0,
        completedJobs: 0,
        rating: '0.0',
        reviewsCount: 0,
        followers: 0,
        complaintsResolved: '0%',
        responseTime: 'Муайян нашудааст',
        isVerified: false,
        verificationStatus: 'pending',
      });
    }

    const payload = { sub: String(user._id || user.id), role: user.role };
    const token = this.jwtService.sign(payload);

    return { user, token };
  }

  async verifyToken(token: string): Promise<any> {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
