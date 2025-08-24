// Load stats on page load
document.addEventListener('DOMContentLoaded', function() {
    loadStats();
    setupEventListeners();
});

async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        document.getElementById('totalUrls').textContent = stats.total_urls || 0;
        document.getElementById('totalClicks').textContent = stats.total_clicks || 0;
        document.getElementById('uniqueVisitors').textContent = stats.total_unique_visitors || 0;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

function setupEventListeners() {
    // Shorten button click
    document.getElementById('shortenBtn').addEventListener('click', shortenUrl);
    
    // Copy button click
    document.querySelector('.copy-btn').addEventListener('click', copyToClipboard);
    
    // Enter key press in input fields
    document.getElementById('originalUrl').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            shortenUrl();
        }
    });

    document.getElementById('customAlias').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            shortenUrl();
        }
    });
}

async function shortenUrl() {
    const originalUrl = document.getElementById('originalUrl').value;
    const customAlias = document.getElementById('customAlias').value;
    
    // Hide previous messages
    document.getElementById('error').style.display = 'none';
    document.getElementById('success').style.display = 'none';
    document.getElementById('result').style.display = 'none';
    document.getElementById('loading').style.display = 'block';
    
    // Disable button during request
    document.getElementById('shortenBtn').disabled = true;

    try {
        const response = await fetch('/api/shorten', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                url: originalUrl,
                customAlias: customAlias || null
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Show success
            document.getElementById('shortUrl').value = data.shortUrl;
            document.getElementById('analyticsUrl').href = `/api/analytics/${data.shortId}`;
            document.getElementById('result').style.display = 'block';
            
            // Show success message
            document.getElementById('success').textContent = 'URL shortened successfully!';
            document.getElementById('success').style.display = 'block';
            
            // Reload stats
            loadStats();
        } else {
            // Show error
            document.getElementById('error').textContent = data.error || 'An error occurred';
            document.getElementById('error').style.display = 'block';
        }
    } catch (error) {
        document.getElementById('error').textContent = 'Network error. Please try again.';
        document.getElementById('error').style.display = 'block';
    } finally {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('shortenBtn').disabled = false;
    }
}

function copyToClipboard() {
    const shortUrlInput = document.getElementById('shortUrl');
    shortUrlInput.select();
    document.execCommand('copy');
    
    // Show copied message
    const copyBtn = document.querySelector('.copy-btn');
    const originalText = copyBtn.textContent;
    copyBtn.textContent = 'Copied!';
    copyBtn.style.background = '#38a169';
    
    setTimeout(() => {
        copyBtn.textContent = originalText;
        copyBtn.style.background = '#48bb78';
    }, 2000);
}
