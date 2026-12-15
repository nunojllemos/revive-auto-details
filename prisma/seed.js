"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("../generated/prisma/client");
var adapter_pg_1 = require("@prisma/adapter-pg");
var bcryptjs_1 = require("bcryptjs");
var prisma = new client_1.PrismaClient({
    adapter: new adapter_pg_1.PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var adminPassword, _a, _b, plans, _i, plans_1, plan;
        var _c, _d;
        var _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    adminPassword = (_e = process.env.ADMIN_PASSWORD) !== null && _e !== void 0 ? _e : "revive-admin-2026";
                    _b = (_a = prisma.user).upsert;
                    _c = {
                        where: { username: "admin" },
                        update: {}
                    };
                    _d = {
                        name: "Dono da Revive",
                        username: "admin"
                    };
                    return [4 /*yield*/, (0, bcryptjs_1.hash)(adminPassword, 10)];
                case 1: return [4 /*yield*/, _b.apply(_a, [(_c.create = (_d.passwordHash = _f.sent(),
                            _d),
                            _c)])];
                case 2:
                    _f.sent();
                    plans = [
                        {
                            name: "Lavagem Básica",
                            description: "Lavagem exterior completa com pré-lavagem e enxaguamento.",
                            price: 15,
                            durationMinutes: 30,
                            features: ["Pré-lavagem", "Espuma ativa", "Enxaguamento final", "Secagem"],
                        },
                        {
                            name: "Lavagem Completa",
                            description: "Lavagem exterior e interior em profundidade.",
                            price: 35,
                            durationMinutes: 60,
                            features: ["Tudo da Básica", "Aspiração interior", "Limpeza de painéis", "Limpeza de vidros"],
                        },
                        {
                            name: "Detailing Premium",
                            description: "Tratamento completo de detailing com polimento e proteção.",
                            price: 120,
                            durationMinutes: 240,
                            features: ["Tudo da Completa", "Polimento", "Proteção cerâmica", "Lavagem a máquina"],
                        },
                    ];
                    _i = 0, plans_1 = plans;
                    _f.label = 3;
                case 3:
                    if (!(_i < plans_1.length)) return [3 /*break*/, 6];
                    plan = plans_1[_i];
                    return [4 /*yield*/, prisma.plan.upsert({
                            where: { id: plan.name === "Lavagem Básica" ? "plan-basica" : plan.name === "Lavagem Completa" ? "plan-completa" : "plan-premium" },
                            update: __assign({}, plan),
                            create: __assign({ id: plan.name === "Lavagem Básica" ? "plan-basica" : plan.name === "Lavagem Completa" ? "plan-completa" : "plan-premium" }, plan),
                        })];
                case 4:
                    _f.sent();
                    _f.label = 5;
                case 5:
                    _i++;
                    return [3 /*break*/, 3];
                case 6: return [2 /*return*/];
            }
        });
    });
}
main()
    .then(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); })
    .catch(function (e) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                console.error(e);
                return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                process.exit(1);
                return [2 /*return*/];
        }
    });
}); });
