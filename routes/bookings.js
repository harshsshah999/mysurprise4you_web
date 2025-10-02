// routes/bookings.js
const express = require('express');
const router = express.Router();
const { Booking, User } = require('../models');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');

// Get all bookings for the authenticated user
router.get('/', auth, async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            where: { user_id: req.user.id },
            order: [['start_date', 'ASC']],
            include: [{ model: User, attributes: ['email'] }]
        });
        // Reconcile statuses based on current time
        const now = new Date();
        const updates = [];
        for (const booking of bookings) {
            let desiredStatus = booking.status;
            if (now < new Date(booking.start_date)) {
                desiredStatus = 'pending';
            } else if (now >= new Date(booking.start_date) && now <= new Date(booking.end_date)) {
                desiredStatus = 'active';
            } else if (now > new Date(booking.end_date)) {
                desiredStatus = 'completed';
            }
            if (desiredStatus !== booking.status) {
                updates.push(booking.update({ status: desiredStatus }));
            }
        }
        if (updates.length > 0) {
            await Promise.all(updates);
        }
        // Refetch to return latest statuses without mutating originals
        const refreshed = await Booking.findAll({
            where: { user_id: req.user.id },
            order: [['start_date', 'ASC']],
            include: [{ model: User, attributes: ['email'] }]
        });
        res.json(refreshed);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({ message: 'Failed to fetch bookings' });
    }
});

// Create a new booking
router.post('/', auth, async (req, res) => {
    try {
        const { startDate, endDate, recipientName, hirerName } = req.body;

        if (!startDate || !endDate || !recipientName) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Check for overlapping bookings - only for the same user
        // Two bookings overlap if: (start1 < end2) AND (start2 < end1)
        const overlappingBooking = await Booking.findOne({
            where: {
                user_id: req.user.id,
                [Op.and]: [
                    {
                        start_date: {
                            [Op.lt]: endDate
                        }
                    },
                    {
                        end_date: {
                            [Op.gt]: startDate
                        }
                    }
                ]
            }
        });

        if (overlappingBooking) {
            return res.status(409).json({ 
                message: 'You already have a surprise scheduled during this time period. Please choose a different time slot.',
                details: {
                    existingStart: overlappingBooking.start_date,
                    existingEnd: overlappingBooking.end_date,
                    newStart: startDate,
                    newEnd: endDate
                }
            });
        }

        // Create the booking with the authenticated user's ID
        const booking = await Booking.create({
            start_date: startDate,
            end_date: endDate,
            recipient_name: recipientName,
            hirer_name: hirerName || req.user.email,
            user_id: req.user.id,
            status: 'pending',
            template_type: 'immersive' // Default template
        });

        res.status(201).json(booking);
    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(500).json({ 
            message: 'Failed to create booking',
            error: error.message 
        });
    }
});

// Update a booking
router.put('/:id', auth, async (req, res) => {
    try {
        const booking = await Booking.findOne({
            where: {
                id: req.params.id,
                user_id: req.user.id
            }
        });

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        // Update the booking with provided fields
        const updateData = {};
        if (req.body.template_type) updateData.template_type = req.body.template_type;
        if (req.body.start_date) updateData.start_date = req.body.start_date;
        if (req.body.end_date) updateData.end_date = req.body.end_date;
        if (req.body.recipient_name) updateData.recipient_name = req.body.recipient_name;
        if (req.body.status) updateData.status = req.body.status;

        await booking.update(updateData);
        res.json(booking);
    } catch (error) {
        console.error('Error updating booking:', error);
        res.status(500).json({ 
            message: 'Failed to update booking',
            error: error.message 
        });
    }
});

// Delete a booking
router.delete('/:id', auth, async (req, res) => {
    try {
        const booking = await Booking.findOne({
            where: {
                id: req.params.id,
                user_id: req.user.id
            }
        });

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        await booking.destroy();
        res.json({ message: 'Booking deleted successfully' });
    } catch (error) {
        console.error('Error deleting booking:', error);
        res.status(500).json({ message: 'Failed to delete booking' });
    }
});

// Update a booking's template type
router.patch('/:id', auth, async (req, res) => {
    try {
        const { template_type } = req.body;
        
        if (!template_type) {
            return res.status(400).json({ message: 'Template type is required' });
        }

        const booking = await Booking.findOne({
            where: {
                id: req.params.id,
                user_id: req.user.id
            }
        });

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        await booking.update({ template_type });
        res.json(booking);
    } catch (error) {
        console.error('Error updating booking:', error);
        res.status(500).json({ message: 'Failed to update booking' });
    }
});

module.exports = router;