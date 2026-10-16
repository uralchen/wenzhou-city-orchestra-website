const fetch = require('node-fetch')

async function testLogin() {
  console.log('=== 测试登录API ===')
  
  try {
    // 测试学生登录
    const response = await fetch('http://localhost:3000/api/auth/callback/credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        studentId: '2024001',
        password: '123456',
        csrfToken: 'test-token'
      })
    })
    
    console.log('响应状态:', response.status)
    console.log('响应头:', Object.fromEntries(response.headers.entries()))
    
    const text = await response.text()
    console.log('响应内容:', text.substring(0, 200))
    
  } catch (error) {
    console.error('请求错误:', error.message)
  }
}

testLogin()



