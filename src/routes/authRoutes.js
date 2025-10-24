import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../prismaClient.js'

const router = express.Router()

// Register a new user endpoing /auth/register

router.post('/register', async (req, res) => {
     
    const { username, password } = req.body
    const hashedpassword  = bcrypt.hashSync(password, 8);
    try{
        const existingUser = await prisma.user.findUnique({ where: { username } });
           if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }
       const user = await prisma.user.create({
        data: {
            username: username,
            password: hashedpassword
        }
       })

        //todo 
        const defaultTodo = `hello :) Add your first todo!`
        await prisma.todo.create({
            data: {
                task: defaultTodo,
                userId: user.id
            }
        })
        //create a jwt token
    // sign token with the newly created user's id
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
    } catch (err) {
      console.log(err.message);
      res.sendStatus(503); 
      
    }

})

router.post('/login', async (req, res) => {
    // we get their email, and we look up the password associated with that email in the database
    // but we get it back and see it's encrypted, which means that we cannot compare it to the one the user just used trying to login
    // so what we can to do, is again, one way encrypt the password the user just entered

    const { username, password } = req.body
    const hashedpassword  = bcrypt.hashSync(password, 8);

    try {

       const user = await prisma.user.findUnique({
        where: {
            username: username
        }
       });
        if(!user) {
            return res.status(404).send({ message: 'user not found' });
        }
        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) {
            return res.status(401).send({ message: 'Invalid username or password' });
        }
        console.log(user)
   const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });
   res.json({ token });
    }catch (err) {
        console.log(err.message);
        res.sendStatus(503);
    }
    

    console.log(hashedpassword)

})


export default router