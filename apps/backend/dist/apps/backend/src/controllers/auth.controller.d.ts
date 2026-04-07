import { AuthService } from '../services/auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(req: any): Promise<{
        access_token: string;
        user: any;
    }>;
    register(req: any): Promise<import("@repo/shared-types").UserDTO>;
    getProfile(req: any): any;
}
//# sourceMappingURL=auth.controller.d.ts.map