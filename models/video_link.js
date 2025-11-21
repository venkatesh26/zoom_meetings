
module.exports = (sequelize, DataTypes) => {
  const VideoLink = sequelize.define('video_links', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    link: { type: DataTypes.TEXT }
  }, { tableName: 'video_links', createdAt: 'created_at', updatedAt: 'modified_at' });

  return VideoLink;

}
