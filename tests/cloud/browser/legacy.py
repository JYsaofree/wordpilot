"""Simulate a pre-existing email user's first username and login from a separate browser context."""
import secrets
import run as qa

def run_legacy():
    p=qa.init()
    email='@example.invalid'
    secret=secrets.token_hex(10)
    handle='qa'
    p.request.post("http://127.0.0.1:8571/seed-original",data={"handle":handle,"secret":secret,"label":handle.upper()})
    def login(page,username):
        qa.act(page,'account')
        qa.check('邮箱' not in qa.getstate(page) and not page.locator('[name=email]').count(), 'Username-only form')
        page.fill('[name=username]',username)
        page.fill('[name=password]',secret)
        with page.expect_navigation(wait_until='domcontentloaded'):
            page.locator('#yajiLogin [type=submit]').click()
        qa.home(page)
    qa.one(p)
    qa.act(p,'account')
    for spelling in [handle,handle.title(),handle[0]+handle[1].upper()]:
        p.fill('[name=username]',spelling)
        p.fill('[name=password]',secret)
        p.locator('#yajiLogin [type=submit]').click()
        p.locator("#yajiLogin .formHint", has_text="登录失败").wait_for()
        p.locator("#yajiLogin [type=submit]:enabled").wait_for()
        qa.check(not p.input_value('[name=password]'), 'Original account rejects wrong case ' + spelling)
    qa.act(p,'close')
    login(p,handle.upper())
    qa.act(p,'account')
    qa.cloud(p,'preview')
    qa.cloud(p,'import')
    qa.synced(p)
    qa.check('1 个已学词' in qa.getstate(p),'Original identity has one studied card')
    url='http://127.0.0.1:8571/rest/v1/rpc/yaji_capacity'
    before=p.request.post(url).json()['remaining']
    qa.check(handle.upper() in qa.getstate(p) and email not in qa.getstate(p),'Username shown in place of original email')
    qa.check(before==19 and p.request.post(url).json()['remaining']==before,'Username sign-in preserves existing seat and all 19 vacancies')
    phone=qa.init(True)
    login(phone,handle.upper())
    qa.act(phone,'account')
    qa.check(handle.upper() in qa.getstate(phone) and '1 个已学词' in qa.getstate(phone),'Fresh mobile browser logs in via username and original password and restores the card')
    qa.check('设置用户名' not in qa.getstate(phone) and '设置恢复码' in qa.getstate(phone),'No duplicate enrollment or unwanted username change')
    qa.check(not qa.errors,'No unexpected requests or browser errors')

if __name__=='__main__':
    qa.run=run_legacy
    qa.main()
