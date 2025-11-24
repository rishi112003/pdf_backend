import Razorpay from "razorpay";
import dotenv from "dotenv";

const Razorpay = require("razorpay");

module.exports = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});


export default razorpay;
