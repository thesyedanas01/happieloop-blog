require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/database');
const User = require('./models/User');
const Post = require('./models/Post');
const Comment = require('./models/Comment');

const seedData = async () => {
  try {
    await connectDB();
    console.log('🌱 Seeding database...\n');

    // Clear existing data
    await Comment.deleteMany({});
    await Post.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data.');

    // Create users
    const users = await User.create([
      {
        username: 'alexchen',
        email: 'alex@example.com',
        password_hash: 'password123',
        bio: 'Full-stack developer and tech writer. Love building things that matter.',
        avatar_url: ''
      },
      {
        username: 'sarahdev',
        email: 'sarah@example.com',
        password_hash: 'password123',
        bio: 'UX designer turned developer. Passionate about accessible web design.',
        avatar_url: ''
      },
      {
        username: 'mikejones',
        email: 'mike@example.com',
        password_hash: 'password123',
        bio: 'Backend engineer. Coffee enthusiast. Open source contributor.',
        avatar_url: ''
      }
    ]);
    console.log(`Created ${users.length} users.`);

    // Create posts
    const posts = await Post.create([
      {
        title: 'Getting Started with Node.js and Express',
        content: `Node.js has revolutionized backend development by bringing JavaScript to the server side. In this guide, we'll walk through setting up a modern Express application from scratch.\n\nExpress is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications. It's the de facto standard server framework for Node.js.\n\nHere are some key concepts to understand:\n\n1. **Routing** - Express provides a straightforward way to handle different HTTP methods and URL paths.\n2. **Middleware** - Functions that have access to the request and response objects, and can modify them or end the request-response cycle.\n3. **Error Handling** - Express has built-in error handling that catches synchronous and asynchronous errors.\n\nTo get started, create a new directory, initialize a Node.js project with npm init, and install Express. From there, you can create your first route handler and start building your API.\n\nRemember to follow best practices like using environment variables for configuration, implementing proper error handling, and structuring your project with a clear separation of concerns.`,
        excerpt: 'A comprehensive guide to building modern backend applications with Node.js and Express framework.',
        author: users[0]._id
      },
      {
        title: 'The Art of Responsive Web Design',
        content: `Responsive web design is no longer optional—it's essential. With users accessing websites from devices of all sizes, creating layouts that adapt seamlessly is a fundamental skill for modern web developers.\n\nThe core principles of responsive design include:\n\n**Fluid Grids**: Instead of fixed-width layouts, use percentage-based widths that scale with the viewport. CSS Grid and Flexbox have made this easier than ever.\n\n**Flexible Images**: Images should scale within their containing elements. The max-width: 100% trick ensures images never overflow their containers.\n\n**Media Queries**: These CSS features allow you to apply different styles based on device characteristics like viewport width, height, and orientation.\n\n**Mobile-First Approach**: Start designing for the smallest screens first, then progressively enhance the layout for larger screens. This approach leads to cleaner, more performant code.\n\nModern CSS features like Container Queries, clamp(), and logical properties are making responsive design even more powerful and intuitive.`,
        excerpt: 'Exploring the core principles and modern techniques for creating websites that look great on any device.',
        author: users[1]._id
      },
      {
        title: 'Understanding MongoDB for Modern Applications',
        content: `MongoDB is a document-oriented NoSQL database that has become one of the most popular choices for modern web applications. Its flexible schema design and powerful query capabilities make it an excellent choice for a wide range of use cases.\n\nKey advantages of MongoDB include:\n\n**Flexible Schema**: Unlike relational databases, MongoDB doesn't require a predefined schema. Documents in the same collection can have different fields, making it easy to evolve your data model.\n\n**Scalability**: MongoDB supports horizontal scaling through sharding, allowing you to distribute data across multiple servers.\n\n**Rich Query Language**: MongoDB provides a powerful query language that supports field queries, range queries, regular expressions, and more.\n\n**Aggregation Framework**: A powerful pipeline-based approach to data processing and analysis, similar to SQL GROUP BY but much more flexible.\n\nWhen combined with Mongoose as an ODM (Object Data Modeling) library, MongoDB becomes even more developer-friendly with schema validation, middleware hooks, and a clean API for database operations.`,
        excerpt: 'A deep dive into MongoDB\'s document model and why it\'s perfect for modern web development.',
        author: users[2]._id
      },
      {
        title: 'Building Secure Authentication Systems',
        content: `Security should never be an afterthought when building web applications. A well-implemented authentication system is the first line of defense for protecting user data and application resources.\n\nHere are the essential components of a secure authentication system:\n\n**Password Hashing**: Never store plain-text passwords. Use bcrypt with a sufficient cost factor (12 or higher) to hash passwords. Bcrypt automatically handles salt generation.\n\n**JWT Tokens**: JSON Web Tokens provide a stateless authentication mechanism. They contain encoded user information and are signed with a secret key to prevent tampering.\n\n**Rate Limiting**: Implement rate limiting on authentication endpoints to prevent brute-force attacks. Libraries like express-rate-limit make this straightforward.\n\n**Input Validation**: Always validate and sanitize user input on the server side. Never trust data from the client.\n\n**HTTPS**: Always use HTTPS in production to encrypt data in transit. This prevents man-in-the-middle attacks.\n\nRemember: security is a continuous process, not a one-time implementation. Stay updated with the latest security best practices and regularly audit your authentication system.`,
        excerpt: 'Essential practices for implementing robust and secure authentication in web applications.',
        author: users[0]._id
      },
      {
        title: 'CSS Grid vs Flexbox: When to Use Which',
        content: `One of the most common questions in modern CSS is when to use Grid versus Flexbox. The truth is, they're complementary tools designed for different layout challenges.\n\n**Flexbox** is designed for one-dimensional layouts—either a row or a column. It excels at:\n- Distributing space among items in a container\n- Aligning items along a single axis\n- Creating navigation bars and toolbars\n- Centering content vertically and horizontally\n\n**CSS Grid** is designed for two-dimensional layouts—rows AND columns simultaneously. It excels at:\n- Creating complex page layouts\n- Placing items in specific grid cells\n- Creating overlapping layouts\n- Building responsive grids without media queries\n\nThe general rule of thumb: use Flexbox for components and small-scale layouts, and Grid for page-level layouts and complex arrangements.\n\nIn practice, you'll often use both together. A Grid layout might define the overall page structure, while Flexbox handles the alignment within individual grid cells.`,
        excerpt: 'A practical comparison of CSS Grid and Flexbox to help you choose the right tool for your layout needs.',
        author: users[1]._id
      }
    ]);
    console.log(`Created ${posts.length} posts.`);

    // Create comments
    const comments = await Comment.create([
      {
        content: 'Great introduction! The middleware explanation was really helpful for understanding how Express processes requests.',
        post: posts[0]._id,
        author: users[1]._id
      },
      {
        content: 'Thanks for this guide. I\'ve been meaning to learn Express and this is a perfect starting point.',
        post: posts[0]._id,
        author: users[2]._id
      },
      {
        content: 'The mobile-first approach tip is so important. It completely changed how I think about CSS.',
        post: posts[1]._id,
        author: users[0]._id
      },
      {
        content: 'Container queries are game-changing! Can you write a follow-up post about them?',
        post: posts[1]._id,
        author: users[2]._id
      },
      {
        content: 'Mongoose makes MongoDB so much more pleasant to work with. Great overview of the benefits.',
        post: posts[2]._id,
        author: users[0]._id
      },
      {
        content: 'I switched from SQL to MongoDB for my latest project and the flexible schema has been amazing.',
        post: posts[2]._id,
        author: users[1]._id
      },
      {
        content: 'The bcrypt section is crucial. I\'ve seen too many apps storing passwords in plain text!',
        post: posts[3]._id,
        author: users[2]._id
      },
      {
        content: 'This is exactly the comparison I needed. I always mix up when to use each one.',
        post: posts[4]._id,
        author: users[0]._id
      },
      {
        content: 'Using both together is the way to go. Grid for layout, Flexbox for alignment within components.',
        post: posts[4]._id,
        author: users[2]._id
      }
    ]);
    console.log(`Created ${comments.length} comments.`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('   alex@example.com / password123');
    console.log('   sarah@example.com / password123');
    console.log('   mike@example.com / password123\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
