import { Sequelize, DataTypes, Model } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Sequelize connection
const databaseUrl = process.env.DATABASE_URL;
// If DATABASE_URL is not defined, fall back to in-memory sqlite (useful for tests)
const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, {
      dialect: 'postgres',
      logging: false,
    })
  : new Sequelize('sqlite::memory:', {
      logging: false,
    });

// Define User model
export class User extends Model {}
User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      validate: {
        isEmail: true,
      },
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('user', 'admin'),
      defaultValue: 'user',
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
  }
);

// Session model (for optional session storage)
export class Session extends Model {}
Session.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sessionId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Session',
    tableName: 'sessions',
    timestamps: true,
  }
);

// Category model
export class Category extends Model {}
Category.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    modelName: 'Category',
    tableName: 'categories',
    timestamps: true,
  }
);

// Document model
export class Document extends Model {}
Document.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    // Foreign keys defined via associations
  },
  {
    sequelize,
    modelName: 'Document',
    tableName: 'documents',
    timestamps: true,
  }
);

// DocumentChunk model
export class DocumentChunk extends Model {}
DocumentChunk.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    chunkIndex: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'DocumentChunk',
    tableName: 'document_chunks',
    timestamps: true,
  }
);

// Project model
export class Project extends Model {}
Project.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Project',
    tableName: 'projects',
    timestamps: true,
  }
);

// Chat model
export class Chat extends Model {}
Chat.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Chat',
    tableName: 'chats',
    timestamps: true,
  }
);

// Message model
export class Message extends Model {}
Message.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    role: {
      type: DataTypes.ENUM('user', 'assistant'),
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    citations: {
      type: DataTypes.JSON,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Message',
    tableName: 'messages',
    timestamps: true,
  }
);

// Define associations
// User has many Sessions
User.hasMany(Session, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
Session.belongsTo(User);

// User has many Projects
User.hasMany(Project, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' });
Project.belongsTo(User);

// User has many Documents
User.hasMany(Document, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Document.belongsTo(User, { foreignKey: 'userId' });

// Category has many Documents
Category.hasMany(Document, { foreignKey: { name: 'categoryId', allowNull: false }, onDelete: 'CASCADE' });
Document.belongsTo(Category, { foreignKey: 'categoryId' });

// Project has many Documents
Project.hasMany(Document, { foreignKey: { name: 'projectId', allowNull: true }, onDelete: 'SET NULL' });
Document.belongsTo(Project, { foreignKey: 'projectId' });

// Document has many DocumentChunks
Document.hasMany(DocumentChunk, { foreignKey: { name: 'documentId', allowNull: false }, onDelete: 'CASCADE' });
DocumentChunk.belongsTo(Document, { foreignKey: 'documentId' });

// User has many Chats
User.hasMany(Chat, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });
Chat.belongsTo(User, { foreignKey: 'userId' });

// Project has many Chats
Project.hasMany(Chat, { foreignKey: { name: 'projectId', allowNull: false }, onDelete: 'CASCADE' });
Chat.belongsTo(Project, { foreignKey: 'projectId' });

// Chat has many Messages
Chat.hasMany(Message, { foreignKey: { name: 'chatId', allowNull: false }, onDelete: 'CASCADE' });
Message.belongsTo(Chat, { foreignKey: 'chatId' });

// Message belongs to User (author) optionally
User.hasMany(Message, { foreignKey: { name: 'userId', allowNull: true }, onDelete: 'SET NULL' });
Message.belongsTo(User, { foreignKey: 'userId' });

export async function initDatabase({ force = false } = {}) {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force });
    console.log('Database synchronized');
  } catch (err) {
    console.error('Unable to connect to the database:', err);
    throw err;
  }
}

export default {
  sequelize,
  User,
  Session,
  Category,
  Document,
  DocumentChunk,
  Project,
  Chat,
  Message,
  initDatabase,
};