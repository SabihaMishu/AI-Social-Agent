const express = require('express');
const router = express.Router();

// Get n8n callback webhook from environment
const N8N_APPROVAL_URL = process.env.N8N_APPROVAL_WEBHOOK_URL || 'http://localhost:5678/webhook-test/approval-callback';

/**
 * GET /approve
 * Triggered when admin clicks "Approve & Publish" in Gmail.
 * Forwards approval to n8n and redirects to the confirmation page.
 */
router.get('/approve', async (req, res) => {
    const { executionId, topic, schedule, platforms } = req.query;

    if (!executionId) {
        return res.status(400).send('Missing executionId in request query.');
    }

    try {
        console.log(`[APPROVAL] Approving campaign execution ${executionId}...`);
        
        // Forward decision to n8n approval callback webhook
        const response = await fetch(N8N_APPROVAL_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                executionId,
                approved: true,
                topic,
                schedule,
                platforms
            })
        });

        if (!response.ok) {
            console.error(`[APPROVAL ERROR] n8n callback failed with status ${response.status}`);
        }

        // Redirect to success page with query params for display
        const redirectUrl = `/approved.html?topic=${encodeURIComponent(topic || '')}&schedule=${encodeURIComponent(schedule || '')}&platforms=${encodeURIComponent(platforms || '')}`;
        return res.redirect(redirectUrl);
    } catch (error) {
        console.log(`\n======================================================================`);
        console.log(`⚠️  [N8N OFFLINE] Could not notify n8n of approval decision at: ${N8N_APPROVAL_URL}`);
        console.log(`👉 Reason: ${error.message}`);
        console.log(`[LOCAL MOCK MODE] Simulating mock publishing timeline locally...`);
        console.log(`======================================================================`);
        
        // Simulating the publish nodes
        const platformList = platforms ? platforms.split(',') : ['facebook', 'instagram'];
        platformList.forEach(p => {
            const platformName = p.trim().toUpperCase();
            if (platformName) {
                console.log(`\n--- [MOCK PUBLISH - ${platformName} (LOCAL FALLBACK)] ---`);
                console.log(`Timestamp: ${new Date().toISOString()}`);
                console.log(`Topic: ${topic}`);
                console.log(`Schedule: ${schedule}`);
                console.log(`Status: Successfully published to mock ${platformName} feed.`);
                console.log(`--------------------------------------------------------\n`);
            }
        });

        const redirectUrl = `/approved.html?topic=${encodeURIComponent(topic || '')}&schedule=${encodeURIComponent(schedule || '')}&platforms=${encodeURIComponent(platforms || '')}`;
        return res.redirect(redirectUrl);
    }
});

/**
 * GET /reject
 * Triggered when admin clicks "Reject Campaign" in Gmail.
 * Forwards rejection to n8n and redirects to the rejection page.
 */
router.get('/reject', async (req, res) => {
    const { executionId, topic } = req.query;

    if (!executionId) {
        return res.status(400).send('Missing executionId in request query.');
    }

    try {
        console.log(`[REJECTION] Rejecting campaign execution ${executionId}...`);

        // Forward decision to n8n approval callback webhook
        const response = await fetch(N8N_APPROVAL_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                executionId,
                approved: false,
                topic
            })
        });

        if (!response.ok) {
            console.error(`[REJECTION ERROR] n8n callback failed with status ${response.status}`);
        }

        // Redirect to rejection confirmation page
        const redirectUrl = `/rejected.html?topic=${encodeURIComponent(topic || '')}`;
        return res.redirect(redirectUrl);
    } catch (error) {
        console.error('[REJECTION ERROR] Failed to forward rejection to n8n:', error.message);
        return res.redirect(`/rejected.html?topic=${encodeURIComponent(topic || '')}`);
    }
});

module.exports = router;
