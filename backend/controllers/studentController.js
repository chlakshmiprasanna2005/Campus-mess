const asyncHandler = require("../middleware/asyncHandler");

const User = require("../models/User");
const Order = require("../models/Order");

const bcrypt = require("bcryptjs");


const getDashboard = asyncHandler(async (req, res) => {

    const studentId = req.user._id;


    const totalOrders = await Order.countDocuments({
        student: studentId
    });


    const pendingOrders = await Order.countDocuments({
        student: studentId,
        status: "pending"
    });


    const preparingOrders = await Order.countDocuments({
        student: studentId,
        status: "preparing"
    });


    const readyOrders = await Order.countDocuments({
        student: studentId,
        status: "ready"
    });


    const collectedOrders = await Order.countDocuments({
        student: studentId,
        status: "collected"
    });


    const recentOrders = await Order.find({
        student: studentId
    })
    .sort({
        createdAt: -1
    })
    .limit(5);



    res.status(200).json({

        success:true,

        dashboard:{
            totalOrders,
            pendingOrders,
            preparingOrders,
            readyOrders,
            collectedOrders,
            recentOrders
        }

    });

});



const getProfile = asyncHandler(async(req,res)=>{


    const user = await User.findById(req.user._id);



    if(!user){

        res.status(404);

        throw new Error("Student not found");

    }



    res.status(200).json({

        success:true,

        profile:{

            id:user._id,

            name:user.name,

            email:user.email,

            rollNumber:user.rollNumber,

            phone:user.phone,

            role:user.role

        }

    });



});



const updateProfile = asyncHandler(async(req,res)=>{


    const user = await User
        .findById(req.user._id)
        .select("+password");



    if(!user){

        res.status(404);

        throw new Error("Student not found");

    }



    const {
        name,
        phone,
        password
    } = req.body;



    if(name){

        user.name=name;

    }



    if(phone){

        user.phone=phone;

    }




    if(password){


        const salt = await bcrypt.genSalt(10);


        user.password =
            await bcrypt.hash(password,salt);


    }




    await user.save();




    res.status(200).json({

        success:true,

        message:"Profile updated successfully",


        profile:{

            id:user._id,

            name:user.name,

            email:user.email,

            rollNumber:user.rollNumber,

            phone:user.phone,

            role:user.role

        }


    });



});




const getOrderHistory = asyncHandler(async(req,res)=>{


    const orders = await Order.find({

        student:req.user._id

    })
    .sort({

        createdAt:-1

    });



    res.status(200).json({

        success:true,

        totalOrders:orders.length,

        orders

    });



});





module.exports={

    getDashboard,

    getProfile,

    updateProfile,

    getOrderHistory

};