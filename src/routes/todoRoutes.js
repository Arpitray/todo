
import express from 'express'
import prisma from '../prismaClient.js'


const router = express.Router()

// Get all todos for logged-in user
router.get('/', async (req, res) => {
   const todos = await prisma.todo.findMany({
    where: {
        userId: req.userId
    }
   });
    res.json(todos)
})

// Create a new todo
router.post('/', async(req, res) => {
    // defensive: ensure JSON body was parsed
    if (!req.body) {
        console.log('POST /todos missing req.body. headers:', req.headers)
        return res.status(400).json({ message: 'Missing JSON body' })
    }
    const { task } = req.body

   const todo = await prisma.todo.create({
    data: {
        task,
        userId: req.userId
    }
   });
    res.json(todo)
})

// Update a todo
router.put('/:id', async(req, res) => {
    const { completed } = req.body
    const { id } = req.params
    const idInt = parseInt(id)
    // ensure the todo belongs to the requesting user
    const existing = await prisma.todo.findFirst({ where: { id: idInt, userId: req.userId } })
    if (!existing) return res.status(404).json({ message: 'Todo not found' })

   const updateTodo = await prisma.todo.update({
    where: { id: idInt },
    data: { completed: !!completed }
   })

    res.json(updateTodo)
})

// Delete a todo
router.delete('/:id', async(req, res) => {
    const { id } = req.params
    const userId = req.userId
    const idInt = parseInt(id)
    const existing = await prisma.todo.findFirst({ where: { id: idInt, userId } })
    if (!existing) return res.status(404).json({ message: 'Todo not found' })

   await prisma.todo.delete({ where: { id: idInt } })
    res.sendStatus(204)
})

export default router
