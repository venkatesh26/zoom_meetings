const bcrypt = require('bcryptjs');
const { Op, fn, col, literal } = require("sequelize");
const models = require('../models');

module.exports = {
  async listUsers(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const { count, rows } = await models.users.findAndCountAll({
        offset,
        limit,
        order: [['id', 'DESC']]
      });

      res.json({
        status: true,
        totalRecords: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        data: rows
      });
    } catch (error) {
      console.error('Error listing users:', error);
      res.status(200).json({ status: false, message: error,message });
    }
  },
  async addUser(req, res) {
    try 
    {
      const { name, password, mobile_no, email } = req.body;
      if(!email || !password || !mobile_no) return res.status(200).json({ message: 'Missing required'});

      const data = req.body;
      const existing = await models.users.findOne({ where: {  email:data.email }});
      if(existing) return res.status(200).json({ status: false, message: 'Email Already exists' });

      const mobile_no_exist = await models.users.findOne({ where: { mobile_no:data.mobile_no }});
      if(mobile_no_exist) return res.status(200).json({ status: false, message: 'Mobile No Already exists' });

      data.password =  await bcrypt.hash(password, 10);

      const user = await models.users.create(data);
      res.json({ status: true, message: 'User Added Succesfully' });
    } catch (error) {
      console.error('Error adding user:', error);
      res.status(200).json({ status: false, message: error.message });
    }
  },
  async editUser(req, res) {
    try {
      const id = req.params.id;
      const user = await models.users.findByPk(id);
      if (!user) return res.status(200).json({ status: false, error: 'User not found' });

      const data = req.body;
      if(data.password){
        data.password =  await bcrypt.hash(data.password, 10);
      }
      else{
        delete data.password;
      }
      await user.update(data);
      res.json({ status: true, user });
    } catch (error) {
      console.error('Error editing user:', error);
      res.status(200).json({ status: false, error: error.message });
    }
  },
  async listZoom(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const { count, rows } = await models.zoom_meetings.findAndCountAll({
        offset,
        limit,
        order: [['id', 'DESC']]
      });

      res.json({
        status: true,
        totalRecords: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        data: rows
      });
    } catch (error) {
      console.error('Error listing zoom meetings:', error);
      res.status(500).json({ status: false, message: error.message });
    }
  },
  async addZoom(req, res) {
    try {
      const zoom = await models.zoom_meetings.create(req.body);
      res.json({ status: true, message:"Zoom Meeting Added Succesfully" });
    } catch (error) {
      console.error('Error adding zoom meeting:', error);
      res.status(500).json({ status: false, message: error.message});
    }
  },
  async editZoom(req, res) {
    try {
      const id = req.params.id;
      const zoom = await models.zoom_meetings.findByPk(id);
      if (!zoom) return res.status(404).json({ status: false, message: 'Zoom meeting not found' });
      await zoom.update(req.body);
      res.json({ status: true, message: 'Updated Successfully' });
    } catch (error) {
      console.error('Error editing zoom meeting:', error);
      res.status(200).json({ ok: false, message: error.message });
    }
  },
  async deleteZoom(req, res) {
    try {
      const id = req.params.id;
      const zoom = await models.zoom_meetings.findByPk(id);
      if (!zoom) return res.status(404).json({ status: false, message: 'Zoom meeting not found' });
      await zoom.destroy();
      res.json({ status: true, message: 'Deleted Successfully' });
    } catch (error) {
      console.error('Error deleting zoom meeting:', error);
      res.status(200).json({ ok: false, message: error.message });
    }
  },
  async listSupportZoom(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const { count, rows } = await models.zoom_support_meetings.findAndCountAll({
        offset,
        limit,
        order: [['id', 'DESC']]
      });

      res.json({
        status: true,
        totalRecords: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        data: rows
      });
    } catch (error) {
      console.error('Error listing zoom Suppport meetings:', error);
      res.status(500).json({ status: false, message: error.message });
    }
  },
  async addSupportZoom(req, res) {
    try {
      const zoom = await models.zoom_support_meetings.create(req.body);
      res.json({ status: true, message:"Zoom Support Meeting Added Succesfully" });
    } catch (error) {
      console.error('Error adding zoom meeting:', error);
      res.status(500).json({ status: false, message: error.message});
    }
  },
  async editSupportZoom(req, res) {
    try {
      const id = req.params.id;
      const zoom = await models.zoom_support_meetings.findByPk(id);
      if (!zoom) return res.status(404).json({ status: false, message: 'Zoom Support meeting not found' });
      await zoom.update(req.body);
      res.json({ status: true, message: 'Updated Successfully' });
    } catch (error) {
      console.error('Error editing zoom Support meeting:', error);
      res.status(200).json({ ok: false, message: error.message });
    }
  },
  async deleteSupportZoom(req, res) {
    try {
      const id = req.params.id;
      const zoom = await models.zoom_support_meetings.findByPk(id);
      if (!zoom) return res.status(404).json({ status: false, message: 'Zoom Support meeting not found' });
      await zoom.destroy();
      res.json({ status: true, message: 'Deleted Successfully' });
    } catch (error) {
      console.error('Error deleting zoom Support meeting:', error);
      res.status(200).json({ ok: false, message: error.message });
    }
  },
  async listVideos(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const { count, rows } = await models.video_links.findAndCountAll({
        offset,
        limit,
        order: [['id', 'DESC']]
      });

      res.json({
        status: true,
        totalRecords: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        data: rows
      });
    } catch (error) {
      console.error('Error listing videos:', error);
      res.status(200).json({ status: false, message: error.message });
    }
  },
  async addVideo(req, res) {
    try {
      const video = await  models.video_links.create(req.body);
      res.json({ status: true, message:"Added Successfully" });
    } catch (error) {
      console.error('Error adding video:', error);
      res.status(200).json({ status: false, message: error.message });
    }
  },
  async editVideo(req, res) {
    try {
      const id = req.params.id;
      const video = await  models.video_links.findByPk(id);
      if (!video) return res.status(200).json({ status: false, message: 'Video not found' });
      await video.update(req.body);
      res.json({ status: true,  message: 'Updated Successfully' });
    } catch (error) {
      console.error('Error editing video:', error);
      res.status(500).json({ status: false, message: error.message });
    }
  },
  async deleteVideo(req, res) {
    try {
      const id = req.params.id;
      const video = await  models.video_links.findByPk(id);
      if (!video) return res.status(200).json({ status: false, message: 'Video not found' });
      await video.destroy();
      res.json({ status: true,  message: 'Deleted Successfully' });
    } catch (error) {
      console.error('Error Deleted video:', error);
      res.status(500).json({ status: false, message: error.message });
    }
  },
  async listSubscriptions(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const { count, rows } = await  models.subscriptions.findAndCountAll({
        offset,
        limit,
        order: [['id', 'DESC']]
      });

      res.json({
        status: true,
        totalRecords: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        data: rows
      });
    } catch (error) {
      console.error('Error listing Payment:', error);
      res.status(200).json({ status: false, message: error.message });
    }
  },
  async listPayments(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 5;
      const offset = (page - 1) * limit;

      const { count, rows } = await  models.payments.findAndCountAll({
 include: [
          {
            model: models.subscriptions,
            attributes: ["plan_name", "subscription_id"],
            include: [
              {
                model: models.users,
                attributes: ["id", "name", "email"],
              },
            ],
          },
        ],
        offset,
        limit,
        order: [['id', 'DESC']]
      });

      res.json({
        status: true,
        totalRecords: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        data: rows
      });
    } catch (error) {
      console.error('Error listing Payment:', error);
      res.status(200).json({ status: false, message: error.message });
    }
  },
  async dashboard(req, res){
    try 
    {
      // 1. Total users
      const total_users_count = await models.users.count({
        where: { is_active: true }
      });

      // 2. Total active subscriptions
      const total_active_subscriptions = await models.payments.count({
        where: {
          status: "captured"
        }
      });

      // 3. Total revenue
      const total_revenue_result = await models.payments.findOne({
        attributes: [[fn("SUM", col("amount")), "total"]],
        where: {
          status: "captured"
        },
        raw: true
      });
      const total_revenue = total_revenue_result?.total || 0;

      // 4. Total zoom meetings
      const total_zoom_meetings = await models.zoom_meetings.count({
      });

      const latest_subscriptions = await models.payments.findAll({
        where: { status: "captured" },
        include: [
          {
            model: models.subscriptions,
            attributes: ["plan_name", "subscription_id"],
            include: [
              {
                model: models.users,
                attributes: ["id", "name", "email"],
              },
            ],
          },
        ],
        order: [["created_at", "DESC"]],
        limit: 5,
        attributes: ["payment_id", "amount", "status", "created_at"],
      });

      // 6. Last 7 days subscriptions

    

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const last_7_days_subscriptions = await models.payments.findAll({
          attributes: [
            [fn('DATE', col('created_at')), 'date'],
            [fn('COUNT', col('*')), 'count']
          ],
          where: {
            status: 'captured',
            created_at: {
              [Op.gte]: sevenDaysAgo
            }
          },
          group: [fn('DATE', col('created_at'))],
          order: [[fn('DATE', col('created_at')), 'ASC']]
        });

        return res.json({
          total_users_count,
          total_active_subscriptions,
          total_revenue,
          total_zoom_meetings,
          latest_subscriptions,
          last_7_days_subscriptions
        });
    } catch (error) {
      console.error("Dashboard error:", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
};
