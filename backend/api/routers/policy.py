from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from api.routers.auth import verify_token

router = APIRouter()


class PolicyAdoptRequest(BaseModel):
    policy_id: str
    city_id: str
    notes: Optional[str] = None


POLICIES = [
    {
        "id": "p1",
        "category": "Transport",
        "priority": "High",
        "title": "Implement Congestion Pricing in CBD",
        "description": "Dynamic congestion pricing during peak hours reduces vehicle entries by 32% and increases public transport ridership by 18%.",
        "confidence": 94,
        "roi": "+$2.4B over 5 years",
        "timeframe": "12–18 months",
        "impact": {"traffic": -32, "pollution": -24, "revenue": 18},
    },
    {
        "id": "p2",
        "category": "Energy",
        "priority": "High",
        "title": "Deploy Solar Canopies on Parking Structures",
        "description": "Install solar canopies across 47 parking structures for 340 MW peak capacity covering 28% of daytime district demand.",
        "confidence": 91,
        "roi": "+$890M NPV",
        "timeframe": "18–24 months",
        "impact": {"energy": 340, "emissions": -180, "cost": -22},
    },
    {
        "id": "p3",
        "category": "Disaster",
        "priority": "Critical",
        "title": "Build Flood Retention Wetlands — District 4",
        "description": "Engineered wetlands reduce 100-year flood damage by 67% and provide ecological co-benefits.",
        "confidence": 88,
        "roi": "$4.1B avoided damages",
        "timeframe": "24–36 months",
        "impact": {"flood_risk": -67, "green_coverage": 3.2, "property": 12},
    },
    {
        "id": "p4",
        "category": "Urban",
        "priority": "Medium",
        "title": "Convert Underused Retail to Mixed-Use",
        "description": "Rezoning 12 vacant commercial zones adds 24,000 housing units and reduces commute distances by 8%.",
        "confidence": 82,
        "roi": "+$1.1B economic activity",
        "timeframe": "36–48 months",
        "impact": {"housing": 24000, "commute": -8, "economy": 15},
    },
    {
        "id": "p5",
        "category": "Environment",
        "priority": "Medium",
        "title": "Urban Tree Corridor — North–South Greenway",
        "description": "14 km continuous tree corridor reduces urban heat island by 2.2°C, lowers A/C demand 11%, improves AQI by 18 points.",
        "confidence": 87,
        "roi": "$320M health cost savings",
        "timeframe": "18–30 months",
        "impact": {"temperature": -2.2, "energy": -11, "air_quality": 18},
    },
    {
        "id": "p6",
        "category": "Transport",
        "priority": "High",
        "title": "Expand Metro to Industrial Zone",
        "description": "Metro Line 2 extension serves 120,000 daily commuters, reducing 42,000 car trips and freight costs by 15%.",
        "confidence": 89,
        "roi": "+$2.8B 10-year NPV",
        "timeframe": "24–42 months",
        "impact": {"ridership": 120000, "cars": -42000, "logistics": -15},
    },
]

_adopted_policies: list = []


@router.get("/recommendations/{city_id}")
async def get_recommendations(city_id: str, category: Optional[str] = None,
                               payload: dict = Depends(verify_token)):
    """Get AI policy recommendations for a city."""
    policies = POLICIES
    if category and category.lower() != "all":
        policies = [p for p in policies if p["category"].lower() == category.lower()]
    return {
        "city_id": city_id,
        "model_version": "PolicyAI-v3.2",
        "data_streams": 847,
        "avg_confidence": 88.5,
        "policies": policies,
        "total": len(policies),
    }


@router.post("/adopt")
async def adopt_policy(req: PolicyAdoptRequest, payload: dict = Depends(verify_token)):
    """Adopt a policy for a city."""
    policy = next((p for p in POLICIES if p["id"] == req.policy_id), None)
    if not policy:
        raise HTTPException(status_code=404, detail="Policy not found")
    adoption = {
        "policy_id": req.policy_id,
        "city_id": req.city_id,
        "adopted_by": payload.get("sub"),
        "notes": req.notes,
        "policy_title": policy["title"],
    }
    _adopted_policies.append(adoption)
    return {"message": "Policy adopted successfully", "adoption": adoption}


@router.get("/adopted/{city_id}")
async def get_adopted_policies(city_id: str, payload: dict = Depends(verify_token)):
    """List adopted policies for a city."""
    adopted = [a for a in _adopted_policies if a["city_id"] == city_id]
    return {"city_id": city_id, "adopted_policies": adopted, "total": len(adopted)}


@router.get("/impact/{city_id}")
async def simulate_policy_impact(city_id: str, payload: dict = Depends(verify_token)):
    """Simulate combined impact of all adopted policies for a city."""
    adopted = [a for a in _adopted_policies if a["city_id"] == city_id]
    return {
        "city_id": city_id,
        "adopted_count": len(adopted),
        "projected_impact": {
            "traffic_reduction_pct": 28,
            "energy_savings_pct": 18,
            "co2_reduction_mt_year": 0.42,
            "flood_risk_reduction_pct": 45,
            "housing_units_added": 24000,
            "combined_roi_usd_10yr": 8_400_000_000,
        },
    }
