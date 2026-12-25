import bcrypt from "bcrypt";

import {
    findUserByEmail,
    createUser
} from "../models/userModel.js";

export async function register(req, res, next) {
    try {
        const {
            fullName,
            email,
            password
        } = req.body || {};

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (
            cleanName.length < 2 ||
            cleanName.length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid full name"
            });
        }

        if (
            cleanEmail.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        if (
            password.length < 12 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 12 characters and at most 72 UTF-8 bytes"
            });
        }

        const existingUser =
            await findUserByEmail(cleanEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        const user = await createUser({
            fullName: cleanName,
            email: cleanEmail,
            passwordHash
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            data: {
                user
            }
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        next(error);
    }
}