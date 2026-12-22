import sys
import os
from datetime import datetime, date
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend')))
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from app import app, db
from models.schema import FestivalEvent, FestivalAlert, FestivalAlertPreference
from services.festival_service import run_festival_background_sync
import json

def run_all_14_tests():
    print("==================================================================")
    print("       AI AGRI CONNECT - 14-POINT FESTIVAL DEMAND & ALERT SUITE   ")
    print("==================================================================")
    results = {}

    with app.test_client() as client:
        # Pre-sync database
        with app.app_context():
            run_festival_background_sync()

        # TEST 1: Open Producer dashboard - regional festival calendar data
        try:
            r = client.get('/api/festivals?state=Tamil%20Nadu')
            assert r.status_code == 200, f"Expected 200, got {r.status_code}"
            data = r.get_json()
            assert data['success'] is True
            assert len(data['festivals']) > 0
            results['TEST 1: Producer Regional Calendar'] = f"PASSED ({len(data['festivals'])} festivals found for Tamil Nadu)"
        except Exception as e:
            results['TEST 1: Producer Regional Calendar'] = f"FAILED: {e}"

        # TEST 2: Open Buyer dashboard - same relevant calendar appears with buyer recommendations
        try:
            r = client.get('/api/demand/festival-forecast?product_name=Banana&role=buyer&district=Coimbatore')
            assert r.status_code == 200
            data = r.get_json()
            assert data['success'] is True
            assert data['role'] == 'buyer'
            assert 'procurement_advice' in data['recommendations']
            assert 'suggested_purchasing_window' in data['recommendations']
            results['TEST 2: Buyer Dashboard Recommendations'] = f"PASSED ({data['recommendations']['procurement_advice'][:45]}...)"
        except Exception as e:
            results['TEST 2: Buyer Dashboard Recommendations'] = f"FAILED: {e}"

        # TEST 3: Select a festival - correct verified date and dynamic countdown
        try:
            r = client.get('/api/festivals/upcoming')
            assert r.status_code == 200
            fests = r.get_json()['upcoming_festivals']
            assert len(fests) > 0
            first = fests[0]
            assert 'countdown_text' in first
            assert 'days_remaining' in first
            assert first['verification_status'] == 'verified'
            results['TEST 3: Festival Selection & Dynamic Countdown'] = f"PASSED ({first['festival_name']} -> {first['countdown_text']})"
        except Exception as e:
            results['TEST 3: Festival Selection & Dynamic Countdown'] = f"FAILED: {e}"

        # TEST 4: Select a different district/region - district-specific festivals and demand insights (Tamil Nadu APMCs)
        try:
            r_all = client.get('/api/festivals?state=Tamil%20Nadu')
            r_cbe = client.get('/api/festivals?state=Tamil%20Nadu&district=Coimbatore')
            r_mdu = client.get('/api/festivals?state=Tamil%20Nadu&district=Madurai')
            
            all_count = r_all.get_json()['count']
            cbe_fests = [f['festival_name'] for f in r_cbe.get_json()['festivals']]
            mdu_fests = [f['festival_name'] for f in r_mdu.get_json()['festivals']]
            
            assert any('Pongal' in f for f in cbe_fests), "Coimbatore APMC should have Pongal"
            assert any('Chithirai' in f or 'Jallikattu' in f for f in mdu_fests), "Madurai APMC should have Chithirai/Jallikattu"
            results['TEST 4: Regional Filtering'] = f"PASSED (Coimbatore: {len(cbe_fests)}, Madurai: {len(mdu_fests)} of {all_count} Tamil Nadu festivals)"
        except Exception as e:
            results['TEST 4: Regional Filtering'] = f"FAILED: {e}"

        # TEST 5: Select a product - product-specific festival demand forecast
        try:
            r_banana = client.get('/api/demand/festival-forecast?product_name=Banana&role=producer')
            r_flower = client.get('/api/demand/festival-forecast?product_name=Jasmine%20Flower&role=producer')
            
            d_b = r_banana.get_json()['forecast']
            d_f = r_flower.get_json()['forecast']
            
            # Jasmine Flower experiences higher festive spike multiplier than Banana
            assert d_f['percentage_change'] > d_b['percentage_change'], "Jasmine Flower surge should exceed Banana"
            results['TEST 5: Product-Specific Demand Forecast'] = f"PASSED (Banana: +{d_b['percentage_change']}%, Jasmine: +{d_f['percentage_change']}%)"
        except Exception as e:
            results['TEST 5: Product-Specific Demand Forecast'] = f"FAILED: {e}"

        # TEST 6: Check dynamic countdown calculation - countdown calculated from actual dates
        try:
            r = client.get('/api/festivals')
            fests = r.get_json()['festivals']
            dhanteras = next((f for f in fests if 'Dhanteras' in f['festival_name']), None)
            assert dhanteras is not None
            expected_days = (datetime.strptime(dhanteras['festival_date'], '%Y-%m-%d').date() - date.today()).days
            assert dhanteras['days_remaining'] == expected_days, f"Expected {expected_days} days remaining, got {dhanteras['days_remaining']}"
            assert f"{expected_days} days remaining" in dhanteras['countdown_text']
            results['TEST 6: Dynamic Countdown Calculation'] = f"PASSED ({dhanteras['festival_name']}: {dhanteras['countdown_text']})"
        except Exception as e:
            results['TEST 6: Dynamic Countdown Calculation'] = f"FAILED: {e}"

        # TEST 7: Check a completed festival - marked as completed
        try:
            r = client.get('/api/festivals')
            fests = r.get_json()['festivals']
            navratri = next((f for f in fests if 'Navratri' in f['festival_name']), None)
            assert navratri is not None
            assert navratri['days_remaining'] < 0
            assert navratri['countdown_text'] == "Festival completed"
            results['TEST 7: Completed Festival Status'] = f"PASSED ({navratri['festival_name']}: {navratri['countdown_text']})"
        except Exception as e:
            results['TEST 7: Completed Festival Status'] = f"FAILED: {e}"

        # TEST 8: Generate producer alerts - only relevant forecast-supported alerts appear
        try:
            r = client.get('/api/festival-alerts?role=producer')
            alerts = r.get_json()['alerts']
            assert len(alerts) > 0
            for a in alerts:
                assert a['user_role'] == 'producer'
                assert 'Prepare' in a['message'] or 'harvest' in a['message'] or 'Festive' in a['title']
            results['TEST 8: Producer Forecast Alerts'] = f"PASSED ({len(alerts)} alerts, sample: '{alerts[0]['title'][:40]}...')"
        except Exception as e:
            results['TEST 8: Producer Forecast Alerts'] = f"FAILED: {e}"

        # TEST 9: Generate buyer alerts - only relevant product and market alerts appear
        try:
            r = client.get('/api/festival-alerts?role=buyer')
            alerts = r.get_json()['alerts']
            assert len(alerts) > 0
            for a in alerts:
                assert a['user_role'] == 'buyer'
                assert 'Procurement' in a['title'] or 'surge' in a['message'] or 'advance' in a['message']
            results['TEST 9: Buyer Market Alerts'] = f"PASSED ({len(alerts)} alerts, sample: '{alerts[0]['title'][:40]}...')"
        except Exception as e:
            results['TEST 9: Buyer Market Alerts'] = f"FAILED: {e}"

        # TEST 10: Open alerts in both accounts - correct user-specific notification history
        try:
            r_p = client.get('/api/festival-alerts?role=producer')
            r_b = client.get('/api/festival-alerts?role=buyer')
            p_alerts = r_p.get_json()['alerts']
            b_alerts = r_b.get_json()['alerts']
            assert all(a['user_role'] == 'producer' for a in p_alerts)
            assert all(a['user_role'] == 'buyer' for a in b_alerts)
            results['TEST 10: User Role Alert Isolation'] = f"PASSED (Producer: {len(p_alerts)}, Buyer: {len(b_alerts)})"
        except Exception as e:
            results['TEST 10: User Role Alert Isolation'] = f"FAILED: {e}"

        # TEST 11: Disable festival notifications - no new festival notifications for that user
        try:
            # Disable for user 1
            r_put = client.put('/api/festival-alert-preferences', json={
                'user_id': 1,
                'festival_alerts_enabled': False
            })
            assert r_put.status_code == 200
            assert r_put.get_json()['preferences']['festival_alerts_enabled'] is False
            
            # Count alerts before
            r_b4 = client.get('/api/festival-alerts?user_id=1')
            cnt_b4 = r_b4.get_json()['count']
            
            # Trigger background sync
            r_sync = client.post('/api/festivals/sync')
            
            # Count alerts after
            r_after = client.get('/api/festival-alerts?user_id=1')
            cnt_after = r_after.get_json()['count']
            assert cnt_after == cnt_b4, f"No new alerts should be created when disabled ({cnt_b4} vs {cnt_after})"

            # Re-enable preferences
            client.put('/api/festival-alert-preferences', json={
                'user_id': 1,
                'festival_alerts_enabled': True
            })
            results['TEST 11: Disable Festival Notifications'] = f"PASSED (Alerts suppressed when toggled off: {cnt_b4} -> {cnt_after})"
        except Exception as e:
            results['TEST 11: Disable Festival Notifications'] = f"FAILED: {e}"

        # TEST 12: Remove historical demand data / test unrecorded crop - Insufficient-data message
        try:
            r = client.get('/api/demand/festival-forecast?product_name=unrecorded&role=producer')
            data = r.get_json()
            assert data.get('insufficient_data') is True, "Must flag insufficient_data"
            assert "Insufficient historical data" in data.get('message', ''), "Must state Insufficient historical data"
            assert 'limitations' in data, "Must provide limitations explanation"
            results['TEST 12: Insufficient Historical Data Handling'] = f"PASSED (Returned '{data.get('message')}' with limitations explanation)"
        except Exception as e:
            results['TEST 12: Insufficient Historical Data Handling'] = f"FAILED: {e}"

        # TEST 13: Run background job twice - no duplicate alerts
        try:
            r1 = client.post('/api/festivals/sync')
            new1 = r1.get_json()['sync_result']['new_alerts_generated']
            r2 = client.post('/api/festivals/sync')
            new2 = r2.get_json()['sync_result']['new_alerts_generated']
            assert new2 == 0, f"Second sync must generate 0 duplicates, got {new2}"
            results['TEST 13: Background Job Deduplication'] = f"PASSED (Run 1: {new1} new, Run 2: {new2} duplicates)"
        except Exception as e:
            results['TEST 13: Background Job Deduplication'] = f"FAILED: {e}"

        # TEST 14: Check existing buyer-producer chat, products, orders, login & health
        try:
            # Health check
            r_health = client.get('/health')
            assert r_health.status_code == 200 and r_health.get_json()['status'] == 'healthy'
            
            # Chat conversation endpoint
            r_conv = client.post('/api/chat/conversation', json={
                'producer_id': 15,
                'buyer_id': 32,
                'product_id': 1
            })
            assert r_conv.status_code in [200, 201]
            
            # Crop quality history
            r_crop = client.get('/api/crop-quality/history')
            assert r_crop.status_code == 200
            
            results['TEST 14: Non-Regression & Existing Module Integrity'] = "PASSED (Health, Chat, Crop Scanner all operating normally)"
        except Exception as e:
            results['TEST 14: Non-Regression & Existing Module Integrity'] = f"FAILED: {e}"

    print("\n--- DETAILED TEST EXECUTION SUMMARY ---")
    all_passed = True
    for test_name, status in results.items():
        print(f"[{'OK' if 'PASSED' in status else 'FAIL'}] {test_name}: {status}")
        if 'FAILED' in status:
            all_passed = False

    print("==================================================================")
    print(f"OVERALL SUITE STATUS: {'ALL 14 TESTS PASSED (100% SUCCESS)' if all_passed else 'SOME TESTS FAILED'}")
    print("==================================================================")
    return all_passed

if __name__ == '__main__':
    run_all_14_tests()
