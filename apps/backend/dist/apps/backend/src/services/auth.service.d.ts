import { UsersService } from './users.service';
import { JwtService } from '@nestjs/jwt';
import { UserDTO } from '@repo/shared-types';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(email: string, pass: string): Promise<any>;
    login(user: any): Promise<{
        access_token: string;
        user: any;
    }>;
    register(user: any): Promise<UserDTO>;
}
//# sourceMappingURL=auth.service.d.ts.map