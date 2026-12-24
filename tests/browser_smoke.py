#!/usr/bin/env python3
"""Real Chromium / WebKit regression tests against an isolated local checkout.
No production saves are touched; audio playback is disabled for this test.
"""
from functools import partial
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
import shutil
import sys
from playwright.sync_api import sync_playwright, expect
expect.set_options(timeout=20000)

ROOT=Path(__file__).resolve().parents[1]
SAVE='paws-3d-test-v124'

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        if len(args)>1 and str(args[1])[0] in '45':
            print('HTTP:',fmt%args,flush=True)

def log(text): print(text, flush=True)

def save(page):
    return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",SAVE)

def check_world(frame):
    expect(frame.locator('#world canvas')).to_have_count(1,timeout=90000)
    expect(frame.locator('html')).to_have_attribute('data-hero-assets','3',timeout=90000)
    expect(frame.locator('html')).to_have_attribute('data-world-assets','2',timeout=90000)
    expect(frame.locator('html')).to_have_attribute('data-garden-assets','2',timeout=90000)

def setup(page,base,profile):
    errors=[]; bad=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('console',lambda msg: log(f'[{profile}] console {msg.type}: {msg.text[:400]}') if msg.type in ('error','warning') else None)
    page.on('response', lambda res: bad.append(f'{res.status} {res.url}') if res.status>=400 else None)
    page.on('requestfailed',lambda req: bad.append(f'{req.failure} {req.url}'))
    # Silence existing soundtrack/effects while exercising all visual/gameplay code.
    # Static checks separately validate the real audio scripts and asset paths.
    page.route('**/js/audio-assets.js',lambda route:route.fulfill(content_type='application/javascript',body='const audioAssets = {};'))
    page.route('**/js/clinic-audio.js',lambda route:route.fulfill(content_type='application/javascript',body='const clinicAudio = {play(){},stop(){}};'))
    # Observe the real event already emitted by the 3D scene, not a mocked engine.
    page.add_init_script("""window.__testFetchSamples=[];document.addEventListener('paws-scene',e=>{
      window.__testPawsScene=e.detail;
      const f=e.detail.fetch,d=e.detail.dogs?.find(x=>x.id===-1);
      if(f&&f.phase!=='idle'&&d){window.__testFetchSamples.push({phase:f.phase,ball:f.ball,dog:{x:d.x,z:d.z}});if(window.__testFetchSamples.length>700)window.__testFetchSamples.shift();}
    });""")
    page.set_default_timeout(30000)
    page.goto(base+'/index.html',wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    check_world(frame)
    log(f'[{profile}] PASS boot, world/hero/garden GLBs and canvas')
    return frame,errors,bad

def run(browser,base,mobile):
    profile='mobile 390x844' if mobile else 'desktop 1280x800'
    ctx=browser.new_context(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':800},
                            is_mobile=mobile,has_touch=mobile,device_scale_factor=1,locale='pl-PL')
    page=ctx.new_page()
    frame,errors,bad=setup(page,base,profile)
    assert save(page)['day']==1 and len(save(page)['dogs'])==3
    frame.locator('#languagePicker').select_option('en')
    expect(frame.locator('#languagePicker')).to_have_value('en')
    frame.locator('#languagePicker').select_option('pl')
    expect(frame.locator('#languagePicker')).to_have_value('pl')
    log(f'[{profile}] PASS language selection and fresh save')
    frame.locator('#continueGame').click()
    expect(frame.locator('#startScreen')).to_be_hidden()
    initial=save(page)
    # Use the player's existing Eco mode for deterministic software-rendered CI.
    quality=frame.locator('#visualQuality')
    expect(quality).to_have_text('Auto')
    quality.click()
    expect(quality).to_have_text('Eco')
    page.wait_for_function("""()=>{
      const d=document.querySelector('#game')?.contentWindow?.__testPawsScene?.dogs?.find(x=>x.id===1);
      return d?.activity&&Math.hypot(d.x+6,d.z-1.3)>.12;
    }""",timeout=45000)
    live=page.evaluate("()=>document.querySelector('#game').contentWindow.__testPawsScene.dogs")
    assert len([d for d in live if d['id']>0 and d['activity']])==3,live
    assert save(page)==initial,'Autonomous visuals altered persisted shelter progress'
    log(f'[{profile}] PASS live resident decisions and actual movement without changing saved needs or budget')
    frame.locator('#scooby').click()
    expect(frame.locator('#notice')).to_contain_text('Scooby')
    before=frame.locator('#weatherMode').inner_text()
    frame.locator('#weatherMode').click()
    assert frame.locator('#weatherMode').inner_text()!=before
    before=frame.locator('#lightMode').inner_text()
    frame.locator('#lightMode').click()
    assert frame.locator('#lightMode').inner_text()!=before
    frame.locator('#left').click()
    frame.locator('#resetView').click()
    if mobile:
        expect(frame.locator('#joystick')).to_be_visible()
        camera=frame.locator('.camera').bounding_box()
        joystick=frame.locator('#joystick').bounding_box()
        assert camera and joystick and camera['y']+camera['height'] <= joystick['y'], (camera,joystick)
        quick=frame.locator('#quick').bounding_box()
        assert quick and (quick['x']>=joystick['x']+joystick['width'] or quick['y']+quick['height']<=joystick['y']), (quick,joystick)
        assert camera['y']+camera['height']<=quick['y'], (camera,quick)
        log(f'[{profile}] PASS camera, quick actions and joystick touch targets do not overlap')
    log(f'[{profile}] PASS Scooby interaction, camera, light/weather, screen controls')
    # Exercise the real world toy from the new button: cancel once, then complete a throw.
    fetch=frame.locator('#playBall')
    expect(fetch).to_be_enabled()
    before=save(page)
    fetch.click()
    expect(fetch).to_have_text('■ Stop')
    fetch.click()
    expect(fetch).to_contain_text('Piłka')
    expect(frame.locator('#notice')).to_contain_text('Zabawa zakończona')
    page.wait_for_function("()=>document.querySelector('#game').contentWindow.__testPawsScene?.fetch?.phase==='idle'",timeout=30000)
    page.evaluate("()=>{document.querySelector('#game').contentWindow.__testFetchSamples=[];}")
    fetch.click()
    expect(fetch).to_have_text('■ Stop')
    try:
        page.wait_for_function("""()=>{
          const w=document.querySelector('#game').contentWindow,h=w.__testFetchSamples||[];
          const phases=new Set(h.map(x=>x.phase));
          return ['throw','chase','return','celebrate'].every(p=>phases.has(p)) &&
                 h.some(x=>x.phase==='throw'&&x.ball.visible&&x.ball.y>.6) &&
                 h.some(x=>x.phase==='return'&&x.ball.visible) &&
                 w.__testPawsScene?.fetch?.phase==='idle';
        }""",timeout=180000)
    except Exception:
        log(str(page.evaluate("""()=>{const w=document.querySelector('#game').contentWindow,h=w.__testFetchSamples;return {phase:w.__testPawsScene?.fetch?.phase,phases:[...new Set(h.map(x=>x.phase))],samples:h.length,last:h.slice(-3)}}""")))
        raise
    expect(fetch).to_contain_text('Piłka')
    history=page.evaluate("()=>document.querySelector('#game').contentWindow.__testFetchSamples")
    assert any((x['dog']['x']-history[0]['dog']['x'])**2+(x['dog']['z']-history[0]['dog']['z'])**2>1 for x in history),history
    assert save(page)==before,'Companion play altered saved shelter progress'
    log(f'[{profile}] PASS real 3D ball: throw, chase, carry, return, cancellation and unchanged save')
    frame.locator('#manage').click()
    expect(frame.locator('#panel')).to_be_visible()
    expect(frame.locator('#dogActivity')).to_contain_text('Teraz:',timeout=30000)
    frame.locator('#rescue').click()
    data=save(page)
    assert data['money']==235 and data['time']==11 and len(data['dogs'])==4, data
    frame.locator('#brunoIntake').click()
    data=save(page)
    assert data['money']==220 and data['time']==10 and len(data['dogs'])==5 and data['bruno']['quietVisits']==0,data
    expect(frame.locator('#brunoFocus')).to_be_visible()
    log(f'[{profile}] PASS rescue and Bruno intake / budget/time')
    frame.locator('#dogs button[data-id="1"]').click()
    frame.locator('#clinicOpen').click()
    expect(frame.locator('#clinic124')).to_be_visible()
    expect(frame.locator('#cScene canvas')).to_have_count(1,timeout=90000)
    expect(frame.locator('#cSceneStatus')).to_contain_text('Pacjent na stole:',timeout=90000)
    expect(frame.locator('#cSteps button')).to_have_count(4)
    expect(frame.locator('#cFinish')).to_be_disabled()
    for i in range(4): frame.locator('#cSteps button').nth(i).click()
    expect(frame.locator('#cFinish')).to_be_enabled()
    frame.locator('#cFinish').click()
    state=save(page);dog=next(d for d in state['dogs'] if d['id']==1)
    assert state['money']==195 and state['time']==9 and dog['vet'] and dog['health']==100, state
    assert len(dog['medicalHistory'])==1 and len(dog['medicalHistory'][0]['checks'])==4
    expect(frame.locator('#cFinish')).to_be_disabled()
    frame.locator('#cClose').click()
    expect(frame.locator('#clinic124')).to_be_hidden()
    log(f'[{profile}] PASS clinic 3D patient, four exams, history, budget and no duplicate charge')
    frame.locator('#next').click()
    state=save(page);assert state['day']==2 and state['time']==12 and state['money']==200,state
    page.reload(wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    assert save(page)['day']==2 and len(save(page)['dogs'])==5
    assert save(page)['dogs'][0]['medicalHistory'][0]['day']==1
    log(f'[{profile}] PASS day advancement and reload persistence')
    if not mobile:
        frame.locator('#saveTools summary').click()
        with page.expect_download() as downloaded:
            frame.locator('#exportSave').click()
        exported=json.loads(downloaded.value.path().read_text())
        assert exported['format']=='paws-of-hope-save' and exported['state']==save(page)
        frame.locator('#saveFile').set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':b'{"dogs":[]}'})
        expect(frame.locator('#saveStatus')).to_contain_text('Nieprawidłowy plik')
        assert save(page)==exported['state']
        extended=json.loads(json.dumps(exported))
        extended['state']['day']=7
        page.once('dialog',lambda dialog:dialog.accept())
        frame.locator('#saveFile').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':json.dumps(extended).encode()})
        page.wait_for_function("(key)=>JSON.parse(localStorage.getItem(key)).day===7",arg=SAVE)
        page.once('dialog',lambda dialog:dialog.accept())
        frame.locator('#restoreSave').click()
        assert save(page)==exported['state']
        log(f'[{profile}] PASS export, invalid import rejection, valid import and previous-copy restore')
        page.evaluate("({key,state})=>{localStorage.setItem(key+'.backup',JSON.stringify(state));localStorage.setItem(key,'broken')}",{'key':SAVE,'state':exported['state']})
        page.reload(wait_until='domcontentloaded')
        frame=page.frame_locator('#game')
        expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
        frame.locator('#saveTools summary').click()
        expect(frame.locator('#saveStatus')).to_contain_text('Odzyskano')
        assert save(page)==exported['state']
        assert page.evaluate("(key)=>localStorage.getItem(key+'.damaged')",SAVE)=='broken'
        log(f'[{profile}] PASS damaged-save recovery and raw snapshot preservation')
        # Seed test data only to cover adoption and legacy-save migration without
        # requiring a long play session; app still processes actual UI actions.
        state=save(page)
        dog=state['dogs'][0];dog.update(food=100,water=100,clean=100,health=100,trust=100,vet=True,days=2)
        page.evaluate("({key,state})=>localStorage.setItem(key,JSON.stringify(state))",{'key':SAVE,'state':state})
        page.reload(wait_until='domcontentloaded')
        frame=page.frame_locator('#game')
        expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
        frame.locator('#continueGame').click()
        frame.locator('#manage').click()
        expect(frame.locator('#adopt')).to_be_enabled()
        frame.locator('#adopt').click()
        adopted=save(page)
        assert adopted['adopted']==1 and len(adopted['dogs'])==4 and not any(d['id']==1 for d in adopted['dogs'])
        log(f'[{profile}] PASS adoption with eligible saved dog')
        page.evaluate("({key,state})=>{localStorage.removeItem(key);localStorage.removeItem(key+'.backup');localStorage.setItem('paws-3d-test-v117',JSON.stringify(state))}",{'key':SAVE,'state':adopted})
        page.reload(wait_until='domcontentloaded')
        expect(page.frame_locator('#game').locator('#continueGame')).to_be_visible(timeout=90000)
        assert save(page)['adopted']==1 and save(page)['day']==2
        log(f'[{profile}] PASS v117 save migration')
        # Seed concrete needs using a disposable save and observe the actual 3D controller.
        state=save(page)
        thirsty=state['dogs'][0];thirsty.update(water=15,health=90,food=80,trust=65)
        fragile=state['dogs'][1];fragile.update(health=20,water=80,food=80)
        page.evaluate("({key,state})=>localStorage.setItem(key,JSON.stringify(state))",{'key':SAVE,'state':state})
        page.reload(wait_until='domcontentloaded')
        frame=page.frame_locator('#game')
        expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
        frame.locator('#continueGame').click()
        page.wait_for_function("""ids=>{
          const ds=document.querySelector('#game')?.contentWindow?.__testPawsScene?.dogs;
          return ds?.find(x=>x.id===ids[0])?.activity==='water' &&
                 ds?.find(x=>x.id===ids[1])?.activity==='rest';
        }""",arg=[thirsty['id'],fragile['id']],timeout=60000)
        frame.locator('#manage').click()
        frame.locator(f'#dogs button[data-id="{thirsty["id"]}"]').click()
        expect(frame.locator('#dogActivity')).to_contain_text('Szuka wody',timeout=30000)
        assert save(page)==state
        log(f'[{profile}] PASS thirsty dog seeks water, fragile dog rests, live card matches 3D behavior')
    # Actual purchase, capacity guard, new homes and reload on a disposable save.
    state=json.loads(json.dumps(initial))
    state.update(money=500,time=20)
    for d in state['dogs']: d['senior']=False
    page.evaluate("({key,state})=>localStorage.setItem(key,JSON.stringify(state))",{'key':SAVE,'state':state})
    page.reload(wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    frame.locator('#continueGame').click()
    frame.locator('#manage').click()
    for _ in range(3): frame.locator('#rescue').click()
    expect(frame.locator('#rescue')).to_be_disabled()
    expect(frame.locator('#buildSummary')).to_contain_text('6 / 6')
    previous=save(page)
    frame.locator('#build-expansion').click()
    expect(frame.locator('#build-expansion')).to_be_disabled()
    expect(frame.locator('html')).to_have_attribute('data-kennel-expansion','built')
    expanded=save(page)
    assert expanded['money']==previous['money']-120 and expanded['time']==previous['time']-2
    assert expanded['shelter']=={'expansion':True}
    for _ in range(2): frame.locator('#rescue').click()
    expect(frame.locator('#buildSummary')).to_contain_text('8 / 8')
    expect(frame.locator('#rescue')).to_be_disabled()
    expect(frame.locator('#rescueMobility')).to_be_disabled()
    page.wait_for_function("""()=>{
      const ds=document.querySelector('#game')?.contentWindow?.__testPawsScene?.dogs;
      return ds?.filter(x=>x.id>=7&&x.z<-3).length===2;
    }""",timeout=60000)
    final_expanded=save(page)
    page.reload(wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    frame.locator('#continueGame').click()
    expect(frame.locator('html')).to_have_attribute('data-kennel-expansion','built')
    assert save(page)==final_expanded
    log(f'[{profile}] PASS construction purchase, six/eight capacity, new physical kennel and persistence')
    # Invest in bedding and enrichment; advance a real day to verify the benefit.
    state=save(page)
    state['dogs'][0].update(senior=True,comfort=70)
    state.update(money=500,time=12)
    page.evaluate("({key,state})=>localStorage.setItem(key,JSON.stringify(state))",{'key':SAVE,'state':state})
    page.reload(wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    frame.locator('#continueGame').click()
    frame.locator('#manage').click()
    frame.locator('#build-beds').click()
    frame.locator('#build-yard').click()
    expect(frame.locator('#build-beds')).to_be_disabled()
    expect(frame.locator('#build-yard')).to_be_disabled()
    expect(frame.locator('html')).to_have_attribute('data-comfort-beds','built')
    expect(frame.locator('html')).to_have_attribute('data-enrichment-yard','built')
    invested=save(page)
    assert invested['money']==355 and invested['time']==9
    assert invested['shelter']=={'expansion':True,'beds':True,'yard':True}
    frame.locator('#next').click()
    assert save(page)['dogs'][0]['comfort']==63
    saved_equipment=save(page)
    page.reload(wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    frame.locator('#continueGame').click()
    expect(frame.locator('html')).to_have_attribute('data-comfort-beds','built')
    expect(frame.locator('html')).to_have_attribute('data-enrichment-yard','built')
    assert save(page)==saved_equipment
    log(f'[{profile}] PASS equipment cost, visible state, reduced comfort decay and persistence')
    # Hire staff, observe the forecast and verify the actual next-day settlement.
    frame.locator('#manage').click()
    prior=save(page)
    frame.locator('#build-coordinator').click()
    expect(frame.locator('#build-coordinator')).to_be_disabled()
    hired=save(page)
    assert hired['money']==prior['money']-100 and hired['time']==prior['time']-2
    expected=hired['money']+30+hired['adopted']*3-10-len(hired['dogs'])*3-6
    if expected<8: expected+=30
    expect(frame.locator('#financeForecast')).to_contain_text(str(expected)+' zł')
    frame.locator('#next').click()
    settled=save(page)
    assert settled['money']==expected and settled['time']==14
    assert settled['financeHistory'][-1]['staffCost']==6
    assert settled['financeHistory'][-1]['after']==expected
    page.reload(wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    frame.locator('#continueGame').click()
    frame.locator('#manage').click()
    expect(frame.locator('#financeHistory summary')).to_be_visible()
    assert save(page)==settled
    log(f'[{profile}] PASS staff purchase, accurate forecast, recurring wages and saved morning reports')
    # Roster is a presentation-only view with urgent and care-garden filters.
    current=save(page)
    for d in current['dogs']: d.update(food=90,water=90,clean=90,health=90,trust=90,comfort=90,vet=True)
    current['dogs'][0].update(water=10,senior=True)
    current['dogs'][1].update(food=20,water=10)
    page.evaluate("({key,state})=>localStorage.setItem(key,JSON.stringify(state))",{'key':SAVE,'state':current})
    page.reload(wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    frame.locator('#continueGame').click()
    frame.locator('#manage').click()
    frame.locator('#dogFilter').select_option('urgent')
    expect(frame.locator('#dogs button')).to_have_count(2)
    assert frame.locator('#dogs button').first.get_attribute('data-id')==str(current['dogs'][1]['id'])
    frame.locator('#dogFilter').select_option('special')
    expect(frame.locator('#dogs button')).to_have_count(1)
    frame.locator('#dogFilter').select_option('all')
    expect(frame.locator('#dogs button')).to_have_count(8)
    expect(frame.locator('#dogs button[aria-pressed="true"]')).to_have_count(1)
    assert save(page)==current
    log(f'[{profile}] PASS urgent and garden roster filters, prioritization and unchanged save')
    # Goal reward is explicit, never repeated during the same in-game day.
    prior=save(page)
    expect(frame.locator('#goal-water')).to_be_disabled()
    expect(frame.locator('#goal-clean')).to_be_enabled()
    frame.locator('#goal-clean').click()
    expect(frame.locator('#goal-clean')).to_be_disabled()
    assert save(page)['money']==prior['money']+10
    assert save(page)['goals']['clean']==prior['day']
    assert save(page)['time']==prior['time']
    log(f'[{profile}] PASS daily care goal progress, eligibility and single reward')
    # Buy bulk feed; the actual care UI reflects the inventory price.
    before_stock=save(page)
    frame.locator('#buyFood').click()
    expect(frame.locator('#supplyLevel')).to_contain_text('5 / 30')
    expect(frame.locator('#feed')).to_contain_text('magazynu')
    stock_save=save(page)
    assert stock_save['foodStock']==5 and stock_save['money']==before_stock['money']-30
    assert stock_save['time']==before_stock['time']-1
    log(f'[{profile}] PASS bulk food purchase, stock pricing and persisted quantity')
    # The checklist and existing adoption eligibility use the same thresholds.
    state=save(page)
    frame.locator(f'#dogs button[data-id="{state["dogs"][0]["id"]}"]').click()
    expect(frame.locator('#adoptionSummary')).to_contain_text('niegotowy')
    frame.locator('#adoptionSummary').click()
    expect(frame.locator('#adoptionChecklist [data-requirement="water"]')).to_have_attribute('data-met','false')
    expect(frame.locator('#adopt')).to_be_disabled()
    frame.locator(f'#dogs button[data-id="{state["dogs"][2]["id"]}"]').click()
    expect(frame.locator('#adoptionSummary')).to_contain_text('Gotowy')
    expect(frame.locator('#adopt')).to_be_enabled()
    assert save(page)==state
    log(f'[{profile}] PASS adoption eligibility checklist and individual care thresholds')
    # Adopt a ready resident via the existing action and inspect the new album.
    pre_adoption=save(page)
    adopted_dog=pre_adoption['dogs'][2]
    frame.locator('#adopt').click()
    after_adoption=save(page)
    assert after_adoption['adopted']==pre_adoption['adopted']+1
    assert len(after_adoption['dogs'])==len(pre_adoption['dogs'])-1
    assert after_adoption['adoptionLog'][-1]['id']==adopted_dog['id']
    expect(frame.locator(f'#albumList [data-adopted-id="{adopted_dog["id"]}"]')).to_be_visible()
    log(f'[{profile}] PASS adoption album records actual in-game adoption')
    # Find the selected resident in the live world and cancel without changing progress.
    before_guide=save(page)
    frame.locator('#locateDog').click()
    expect(frame.locator('#panel')).to_be_hidden()
    expect(frame.locator('#residentGuide')).to_be_visible(timeout=30000)
    expect(frame.locator('#guideText')).to_contain_text('Tobi')
    frame.locator('#guideCancel').click()
    expect(frame.locator('#residentGuide')).to_be_hidden()
    assert save(page)==before_guide
    log(f'[{profile}] PASS live resident locator, cancellation and unchanged progress')
    # Forecast and actual day advancement agree for every resident.
    frame.locator('#manage').click()
    pre_day=save(page)
    expected_risk=0
    predictions={}
    for d in pre_day['dogs']:
        food=max(0,d['food']-20);water=max(0,d['water']-25);clean=max(0,d['clean']-15)
        health=d['health']
        if d.get('condition') and d.get('careDay')!=pre_day['day']:health=max(0,health-4)
        if food<35 or water<25 or clean<30:health=max(0,health-10)
        if health<d['health']:expected_risk+=1
        predictions[d['id']]=(food,water,clean,health)
    expect(frame.locator('#dayPreviewSummary')).to_contain_text(str(expected_risk)+'/'+str(len(pre_day['dogs'])))
    frame.locator('#dayPreviewSummary').click()
    expect(frame.locator('#dayPreviewList [data-risk-dog]')).to_have_count(expected_risk)
    frame.locator('#next').click()
    next_day=save(page)
    assert next_day['day']==pre_day['day']+1
    for d in next_day['dogs']:assert (d['food'],d['water'],d['clean'],d['health'])==predictions[d['id']]
    log(f'[{profile}] PASS next-day health forecast matches actual care decay')
    # New compact navigation is functional and does not change game progress.
    before_nav=save(page)
    frame.locator('#panelJump').select_option('finance')
    expect(frame.locator('#finance')).to_be_focused()
    expect(frame.locator('#panelJump')).to_have_value('')
    frame.locator('#panelJump').select_option('supplies')
    expect(frame.locator('#supplies')).to_be_focused()
    frame.locator('#panelJump').select_option('shelterNeeds')
    expect(frame.locator('#shelterNeeds')).to_be_focused()
    frame.locator('#careGuideTitle').click()
    expect(frame.locator('#careGuideSteps li')).to_have_count(4)
    assert save(page)==before_nav
    # Reload cumulative state with all upgrades, food stock, goals, adoption and reports.
    page.reload(wait_until='domcontentloaded')
    frame=page.frame_locator('#game')
    expect(frame.locator('#continueGame')).to_be_visible(timeout=90000)
    frame.locator('#continueGame').click()
    assert save(page)==before_nav
    expect(frame.locator('html')).to_have_attribute('data-kennel-expansion','built')
    # Real movement: use ordinary keyboard input to approach Tobi, then the actual quick-feed button.
    target_id=before_nav['dogs'][0]['id']
    try:
        page.wait_for_function("""id=>{
          const w=document.querySelector('#game').contentWindow,scene=w.__testPawsScene,d=scene?.dogs?.find(x=>x.id===id);
          if(!d)return false;
          const dx=d.x-scene.player.x,dz=d.z-scene.player.z,len=Math.hypot(dx,dz),a=-Math.PI/4;
          const x=dx*Math.cos(a)-dz*Math.sin(a),y=dx*Math.sin(a)+dz*Math.cos(a);
          const pressed=len>1.8?[...(Math.abs(x)>len*.32?[x>0?'d':'a']:[]),...(Math.abs(y)>len*.32?[y>0?'s':'w']:[])]:[];
          for(const k of ['w','a','s','d'])w.dispatchEvent(new KeyboardEvent(pressed.includes(k)?'keydown':'keyup',{key:k}));
          return len<=1.8;
        }""",arg=target_id,polling=200,timeout=90000)
    finally:
        page.evaluate("()=>{const w=document.querySelector('#game').contentWindow;for(const k of ['w','a','s','d'])w.dispatchEvent(new KeyboardEvent('keyup',{key:k}))}")
    expect(frame.locator('#careStrip')).to_be_visible(timeout=30000)
    expect(frame.locator('#careTitle')).to_contain_text('Tobi')
    pre_feed=save(page)
    frame.locator('#careStrip [data-care="feed"]').click()
    fed=save(page)
    assert fed['foodStock']==pre_feed['foodStock']-1
    assert fed['money']==pre_feed['money'] and fed['time']==pre_feed['time']-1
    assert fed['dogs'][0]['food']>pre_feed['dogs'][0]['food']
    log(f'[{profile}] PASS section navigation, cumulative save reload, real movement and stocked feeding')
    # Reload may cancel in-progress model requests: ignore only aborted
    # requests caused by an explicit navigation, not HTTP/network failures.
    failures=[b for b in bad if 'ERR_ABORTED' not in b and 'Load request cancelled' not in b and 'Frame load interrupted' not in b]
    assert not errors,f'JS exceptions: {errors}'
    assert not failures,f'Network failures: {failures}'
    log(f'[{profile}] PASS no uncaught JS errors or HTTP failures')
    ctx.close()

def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(ROOT)))
    Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            executable=shutil.which('google-chrome') or shutil.which('chromium')
            kwargs={'executable_path':executable} if executable else {}
            webkit=len(sys.argv)>1 and sys.argv[1]=='webkit-mobile'
            browser=p.webkit.launch(headless=True,env={'LIBGL_ALWAYS_SOFTWARE':'1','WEBKIT_DISABLE_DMABUF_RENDERER':'1'}) if webkit else p.chromium.launch(headless=True,args=['--no-sandbox','--mute-audio','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],**kwargs)
            profiles=(False,True) if len(sys.argv)==1 else (sys.argv[1] in ('mobile','webkit-mobile'),)
            for mobile in profiles: run(browser,f'http://127.0.0.1:{server.server_port}',mobile)
            browser.close()
    finally: server.shutdown()

if __name__=='__main__': main()
