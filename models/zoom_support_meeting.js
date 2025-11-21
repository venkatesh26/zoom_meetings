module.exports = (sequelize, DataTypes) => {
  const ZoomSupportMeeting = sequelize.define('zoom_support_meetings', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    event_date: { type: DataTypes.DATEONLY },
    event_start_time: { type: DataTypes.STRING },
    event_end_time: { type: DataTypes.STRING },
    meeting_links: { type: DataTypes.JSON }
  }, { tableName: 'zoom_support_meetings', createdAt: 'created_at', updatedAt: 'modified_at' });

  return ZoomSupportMeeting;
}
