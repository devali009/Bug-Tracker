const sequelize = require('../connection')
const { DataTypes } = require('sequelize')

const User = sequelize.define(
    'User',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        image: {
            type: DataTypes.STRING,
            allowNull: true
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },

        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },

        password: {
            type: DataTypes.STRING,
            allowNull: false
        },
        refresh_token: {
            type: DataTypes.STRING,
            allowNull: true
        },
        user_type: {
            type: DataTypes.ENUM('manager', 'dev', 'qa'),
            allowNull: false
        }
    },
    {
        tableName: 'users',
        timestamps: true
    }
)

module.exports = User
