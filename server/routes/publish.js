const express = require('express');
const router = express.Router();

const PUBLISH_DELAY = parseInt(process.env.PUBLISH_DELAY || '1500', 10);

// Helper for simulating async API call delay
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * POST /publish/facebook
 * Mock endpoint for Facebook Graph API page post.
 */
router.post('/facebook', async (req, res) => {
    const { topic, caption, schedule } = req.body;

    console.log(`\n--- [MOCK PUBLISH - FACEBOOK] ---`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    console.log(`Topic: ${topic}`);
    console.log(`Schedule: ${schedule}`);
    console.log(`Caption:\n"${caption}"`);
    console.log(`---------------------------------\n`);

    // Simulate API network latency
    await sleep(PUBLISH_DELAY);

    const mockPostId = `fb_post_${Math.random().toString(36).substr(2, 9)}`;
    return res.status(200).json({
        success: true,
        platform: 'facebook',
        postId: mockPostId,
        publishUrl: `https://mock.facebook.com/page/posts/${mockPostId}`,
        timestamp: new Date().toISOString()
    });
});

/**
 * POST /publish/instagram
 * Mock endpoint for Instagram Content Publishing API.
 */
router.post('/instagram', async (req, res) => {
    const { topic, caption, schedule } = req.body;

    console.log(`\n--- [MOCK PUBLISH - INSTAGRAM] ---`);
    console.log(`Timestamp: ${new Date().toISOString()}`);
    console.log(`Topic: ${topic}`);
    console.log(`Schedule: ${schedule}`);
    console.log(`Caption:\n"${caption}"`);
    console.log(`---------------------------------\n`);

    // Simulate API network latency
    await sleep(PUBLISH_DELAY);

    const mockPostId = `ig_post_${Math.random().toString(36).substr(2, 9)}`;
    return res.status(200).json({
        success: true,
        platform: 'instagram',
        postId: mockPostId,
        publishUrl: `https://mock.instagram.com/p/${mockPostId}`,
        timestamp: new Date().toISOString()
    });
});

module.exports = router;
