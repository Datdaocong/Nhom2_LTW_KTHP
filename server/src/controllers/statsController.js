import Booking from '../models/Booking.js';

export const getRevenueStats = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const matchStage = { status: 'confirmed' };

    if ((from && /^\d{4}-\d{2}-\d{2}$/.test(from.trim())) || (to && /^\d{4}-\d{2}-\d{2}$/.test(to.trim()))) {
      matchStage.createdAt = {};
      if (from && /^\d{4}-\d{2}-\d{2}$/.test(from.trim())) {
        matchStage.createdAt.$gte = new Date(`${from.trim()}T00:00:00+07:00`);
      }
      if (to && /^\d{4}-\d{2}-\d{2}$/.test(to.trim())) {
        matchStage.createdAt.$lte = new Date(`${to.trim()}T23:59:59.999+07:00`);
      }
    }

    const [byMovie, byDay] = await Promise.all([
      Booking.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$movie',
            totalRevenue: { $sum: '$totalPrice' },
            totalTickets: { $sum: { $size: '$seats' } },
            totalBookings: { $sum: 1 }
          }
        },
        {
          $lookup: {
            from: 'movies',
            localField: '_id',
            foreignField: '_id',
            as: 'movie'
          }
        },
        { $unwind: '$movie' },
        {
          $project: {
            _id: 0,
            movieId: '$_id',
            title: '$movie.title',
            totalRevenue: 1,
            totalTickets: 1,
            totalBookings: 1
          }
        },
        { $sort: { totalRevenue: -1 } }
      ]),
      Booking.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt',
                timezone: '+07:00'
              }
            },
            totalRevenue: { $sum: '$totalPrice' },
            totalTickets: { $sum: { $size: '$seats' } },
            totalBookings: { $sum: 1 }
          }
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            totalRevenue: 1,
            totalTickets: 1,
            totalBookings: 1
          }
        },
        { $sort: { date: -1 } }
      ])
    ]);

    const summary = byMovie.reduce(
      (acc, item) => ({
        totalRevenue: acc.totalRevenue + item.totalRevenue,
        totalTickets: acc.totalTickets + item.totalTickets,
        totalBookings: acc.totalBookings + item.totalBookings
      }),
      { totalRevenue: 0, totalTickets: 0, totalBookings: 0 }
    );

    res.status(200).json({
      summary,
      byMovie,
      byDay
    });
  } catch (error) {
    next(error);
  }
};
