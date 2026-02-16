const UserModel = require("../Models/User");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt')

const signup = async (req,res) => {
    try{
        const {name, email, password} = req.body;
        const user = await UserModel.findOne({ email })
        if(user){
            return res.status(409)
                .json({
                    message: "User already exists",
                    success: false})
        }
        const newUser = new UserModel({ name, email, password });
        newUser.password = await bcrypt.hash(password, 10);
        await newUser.save();
        res.status(201)
            .json({
                message: "User registered successfully",
                success: true})
    }catch(err){
            res.status(500)
            .json({
                message: "Internal Server Error", 
                success: false})
    }
}

    const login = async (req,res) => {
    try{
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email });
        const errMessage = "Auth Failed email or password";
        if(!user){
            return res.status(403).json({ message: errMessage, success: false });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(403).json({ message: errMessage, success: false });
        }
        const token = jwt.sign({ email: user.email, id: user._id }, 
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '24h' });

        return res.status(200).json({
            message: "Login Successful",
            success: true,
            token,
            email: user.email,
            name: user.name
        });
    } catch(err){
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
}

const getUsers = async (req, res) => {
    try {
        const users = await UserModel.find({}, { password: 0, __v: 0 });
        return res.status(200).json({ success: true, users });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Failed to fetch users' });
    }
}

module.exports = {
    signup,
    login,
    getUsers
}
