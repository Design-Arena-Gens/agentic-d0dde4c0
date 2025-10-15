from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime, timedelta
import uuid
import random

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

posts_db: Dict[str, dict] = {}
campaigns_db: Dict[str, dict] = {}
analytics_db: Dict[str, dict] = {}

class Post(BaseModel):
    id: Optional[str] = None
    platform: str
    content: str
    media_url: Optional[str] = None
    scheduled_time: Optional[str] = None
    status: str = "draft"  # draft, scheduled, published, failed
    campaign_id: Optional[str] = None
    created_at: Optional[str] = None
    published_at: Optional[str] = None

class Campaign(BaseModel):
    id: Optional[str] = None
    name: str
    description: Optional[str] = None
    start_date: str
    end_date: str
    budget: Optional[float] = None
    status: str = "active"
    created_at: Optional[str] = None

class ContentSuggestion(BaseModel):
    topic: str
    platform: str

class Analytics(BaseModel):
    platform: str
    date: str
    impressions: int
    engagements: int
    clicks: int
    shares: int

def generate_id():
    return str(uuid.uuid4())

def get_current_time():
    return datetime.now().isoformat()

def init_sample_data():
    sample_posts = [
        {
            "id": generate_id(),
            "platform": "twitter",
            "content": "Excited to announce our new product launch! 🚀 #innovation #tech",
            "status": "published",
            "created_at": (datetime.now() - timedelta(days=5)).isoformat(),
            "published_at": (datetime.now() - timedelta(days=5)).isoformat()
        },
        {
            "id": generate_id(),
            "platform": "linkedin",
            "content": "Join us for our upcoming webinar on digital marketing trends.",
            "status": "published",
            "created_at": (datetime.now() - timedelta(days=3)).isoformat(),
            "published_at": (datetime.now() - timedelta(days=3)).isoformat()
        },
        {
            "id": generate_id(),
            "platform": "instagram",
            "content": "Behind the scenes at our office! 📸 #worklife #team",
            "status": "scheduled",
            "scheduled_time": (datetime.now() + timedelta(days=2)).isoformat(),
            "created_at": (datetime.now() - timedelta(days=1)).isoformat()
        }
    ]
    
    for post in sample_posts:
        posts_db[post["id"]] = post
    
    sample_campaign = {
        "id": generate_id(),
        "name": "Q4 Marketing Campaign",
        "description": "Year-end promotional campaign",
        "start_date": (datetime.now() - timedelta(days=30)).isoformat(),
        "end_date": (datetime.now() + timedelta(days=30)).isoformat(),
        "budget": 10000.0,
        "status": "active",
        "created_at": (datetime.now() - timedelta(days=30)).isoformat()
    }
    campaigns_db[sample_campaign["id"]] = sample_campaign
    
    for i in range(30):
        date = (datetime.now() - timedelta(days=i)).date().isoformat()
        for platform in ["twitter", "linkedin", "instagram", "facebook"]:
            analytics_id = f"{platform}_{date}"
            analytics_db[analytics_id] = {
                "platform": platform,
                "date": date,
                "impressions": random.randint(1000, 10000),
                "engagements": random.randint(100, 1000),
                "clicks": random.randint(50, 500),
                "shares": random.randint(10, 100)
            }

init_sample_data()

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/posts")
async def get_posts(platform: Optional[str] = None, status: Optional[str] = None):
    posts = list(posts_db.values())
    if platform:
        posts = [p for p in posts if p.get("platform") == platform]
    if status:
        posts = [p for p in posts if p.get("status") == status]
    return {"posts": sorted(posts, key=lambda x: x.get("created_at", ""), reverse=True)}

@app.get("/api/posts/{post_id}")
async def get_post(post_id: str):
    if post_id not in posts_db:
        raise HTTPException(status_code=404, detail="Post not found")
    return posts_db[post_id]

@app.post("/api/posts")
async def create_post(post: Post):
    post_id = generate_id()
    post_data = post.model_dump()
    post_data["id"] = post_id
    post_data["created_at"] = get_current_time()
    posts_db[post_id] = post_data
    return post_data

@app.put("/api/posts/{post_id}")
async def update_post(post_id: str, post: Post):
    if post_id not in posts_db:
        raise HTTPException(status_code=404, detail="Post not found")
    post_data = post.model_dump()
    post_data["id"] = post_id
    post_data["created_at"] = posts_db[post_id].get("created_at")
    posts_db[post_id] = post_data
    return post_data

@app.delete("/api/posts/{post_id}")
async def delete_post(post_id: str):
    if post_id not in posts_db:
        raise HTTPException(status_code=404, detail="Post not found")
    del posts_db[post_id]
    return {"message": "Post deleted successfully"}

@app.post("/api/posts/{post_id}/publish")
async def publish_post(post_id: str):
    if post_id not in posts_db:
        raise HTTPException(status_code=404, detail="Post not found")
    posts_db[post_id]["status"] = "published"
    posts_db[post_id]["published_at"] = get_current_time()
    return posts_db[post_id]

@app.get("/api/campaigns")
async def get_campaigns():
    campaigns = list(campaigns_db.values())
    return {"campaigns": sorted(campaigns, key=lambda x: x.get("created_at", ""), reverse=True)}

@app.get("/api/campaigns/{campaign_id}")
async def get_campaign(campaign_id: str):
    if campaign_id not in campaigns_db:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaigns_db[campaign_id]

@app.post("/api/campaigns")
async def create_campaign(campaign: Campaign):
    campaign_id = generate_id()
    campaign_data = campaign.model_dump()
    campaign_data["id"] = campaign_id
    campaign_data["created_at"] = get_current_time()
    campaigns_db[campaign_id] = campaign_data
    return campaign_data

@app.put("/api/campaigns/{campaign_id}")
async def update_campaign(campaign_id: str, campaign: Campaign):
    if campaign_id not in campaigns_db:
        raise HTTPException(status_code=404, detail="Campaign not found")
    campaign_data = campaign.model_dump()
    campaign_data["id"] = campaign_id
    campaign_data["created_at"] = campaigns_db[campaign_id].get("created_at")
    campaigns_db[campaign_id] = campaign_data
    return campaign_data

@app.delete("/api/campaigns/{campaign_id}")
async def delete_campaign(campaign_id: str):
    if campaign_id not in campaigns_db:
        raise HTTPException(status_code=404, detail="Campaign not found")
    del campaigns_db[campaign_id]
    return {"message": "Campaign deleted successfully"}

@app.get("/api/analytics")
async def get_analytics(platform: Optional[str] = None, days: int = 30):
    analytics = list(analytics_db.values())
    if platform:
        analytics = [a for a in analytics if a.get("platform") == platform]
    
    cutoff_date = (datetime.now() - timedelta(days=days)).date().isoformat()
    analytics = [a for a in analytics if a.get("date", "") >= cutoff_date]
    
    return {"analytics": sorted(analytics, key=lambda x: (x.get("platform", ""), x.get("date", "")), reverse=True)}

@app.get("/api/analytics/summary")
async def get_analytics_summary(days: int = 30):
    cutoff_date = (datetime.now() - timedelta(days=days)).date().isoformat()
    analytics = [a for a in analytics_db.values() if a.get("date", "") >= cutoff_date]
    
    total_impressions = sum(a.get("impressions", 0) for a in analytics)
    total_engagements = sum(a.get("engagements", 0) for a in analytics)
    total_clicks = sum(a.get("clicks", 0) for a in analytics)
    total_shares = sum(a.get("shares", 0) for a in analytics)
    
    platform_stats = {}
    for platform in ["twitter", "linkedin", "instagram", "facebook"]:
        platform_analytics = [a for a in analytics if a.get("platform") == platform]
        platform_stats[platform] = {
            "impressions": sum(a.get("impressions", 0) for a in platform_analytics),
            "engagements": sum(a.get("engagements", 0) for a in platform_analytics),
            "clicks": sum(a.get("clicks", 0) for a in platform_analytics),
            "shares": sum(a.get("shares", 0) for a in platform_analytics)
        }
    
    return {
        "total_impressions": total_impressions,
        "total_engagements": total_engagements,
        "total_clicks": total_clicks,
        "total_shares": total_shares,
        "engagement_rate": round((total_engagements / total_impressions * 100) if total_impressions > 0 else 0, 2),
        "platform_breakdown": platform_stats
    }

@app.post("/api/content/suggest")
async def suggest_content(suggestion: ContentSuggestion):
    templates = {
        "twitter": [
            f"🚀 Exciting news about {suggestion.topic}! Our latest insights will transform your approach. #innovation #digitalmarketing",
            f"Did you know? {suggestion.topic} is revolutionizing the industry. Here's what you need to know 👇 #trending #business",
            f"Breaking: New developments in {suggestion.topic}. Stay ahead of the curve with our expert analysis. 📊 #insights"
        ],
        "linkedin": [
            f"In-depth analysis: How {suggestion.topic} is shaping the future of business. Our comprehensive guide covers everything you need to succeed.",
            f"We're thrilled to share our latest findings on {suggestion.topic}. Join the conversation and discover actionable strategies for growth.",
            f"Professional insights: {suggestion.topic} best practices from industry leaders. Learn how to leverage these trends effectively."
        ],
        "instagram": [
            f"✨ {suggestion.topic} inspiration for your feed! Swipe to see more 👉 #lifestyle #inspiration",
            f"Behind the scenes: Our journey with {suggestion.topic} 📸 #authentic #storytelling",
            f"Transform your approach to {suggestion.topic} with these tips! 💡 #motivation #success"
        ],
        "facebook": [
            f"We're passionate about {suggestion.topic}! Here's why it matters and how you can get involved.",
            f"Join our community discussion about {suggestion.topic}. Share your thoughts and experiences below! 👇",
            f"Discover the latest trends in {suggestion.topic}. Click to learn more and stay connected with our updates."
        ]
    }
    
    platform = suggestion.platform.lower()
    if platform not in templates:
        platform = "twitter"
    
    suggestions = templates[platform]
    
    return {
        "suggestions": suggestions,
        "platform": platform,
        "topic": suggestion.topic
    }

@app.get("/api/platforms")
async def get_platforms():
    return {
        "platforms": [
            {"id": "twitter", "name": "Twitter", "icon": "twitter", "color": "#1DA1F2"},
            {"id": "linkedin", "name": "LinkedIn", "icon": "linkedin", "color": "#0077B5"},
            {"id": "instagram", "name": "Instagram", "icon": "instagram", "color": "#E4405F"},
            {"id": "facebook", "name": "Facebook", "icon": "facebook", "color": "#1877F2"}
        ]
    }
