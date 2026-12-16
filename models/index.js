const { Sequelize, DataTypes } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.DATABASE_PATH ?? 'hybridge-blog.sqlite',
  logging: false,
});

const Author = sequelize.define('Author', {
  name: { type: DataTypes.STRING, allowNull: false },
  deletedAt: { type: DataTypes.DATE, defaultValue: null },
}, { paranoid: true });

const Post = sequelize.define('Post', {
  title: { type: DataTypes.STRING, allowNull: false },
  content: { type: DataTypes.TEXT, allowNull: false },
  authorId: { type: DataTypes.INTEGER, allowNull: false },
  deletedAt: { type: DataTypes.DATE, defaultValue: null },
}, { paranoid: true });

Author.hasMany(Post, { foreignKey: 'authorId', onDelete: 'RESTRICT' });
Post.belongsTo(Author, { foreignKey: 'authorId', onDelete: 'RESTRICT' });

module.exports = { sequelize, Author, Post };
