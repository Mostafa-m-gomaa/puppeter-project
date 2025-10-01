const puppeteer = require('puppeteer');
const axios = require('axios');



async function scrapeAndSend() {
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: null,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
  );
  await page.goto('https://khamsat.com/community/requests', { waitUntil: 'networkidle2' });
  await new Promise(resolve => setTimeout(resolve, 5000));

  try {
    await page.waitForFunction(() => {
      return document.querySelectorAll('td.details-td h3.details-head a').length > 0;
    }, { timeout: 15000 });

    const jobs = await page.$$eval('td.details-td h3.details-head a', els =>
      els.map(el => ({
        title: el.textContent.trim(),
        link: 'https://khamsat.com' + el.getAttribute('href')
      }))
    );

    const keywords = [ 'تطبيق','اتمته','اتمتة','الكتروني','برمجه','برمجة', 'موقع', 'سكريبت', 'كود', 'backend', 'frontend', 'javascript', 'node', 'react', 'api'];

    const programmingJobs = jobs.filter(job =>
      keywords.some(keyword => job.title.toLowerCase().includes(keyword.toLowerCase()))
    );

    if (programmingJobs.length > 0) {
      const message = `💼 لقيت ${programmingJobs.length} شغلانة برمجة:\n\n` +
        programmingJobs.map((job, i) => `${i + 1}. ${job.title}\n${job.link}`).join('\n\n');

      console.log(message);

      // إرسال على واتساب باستخدام Wasender
      await axios.post('https://wasenderapi.com/api/send-message', {
        to: '201113424043',
        text: message
      }, {
        headers: {
          Authorization: `Bearer 7d55ffad5c4897c5013dd801cb992697b8182cbc2f38f90304817be8f8a39cd0`,
          'Content-Type': 'application/json'
        }
      });

    } else {
      console.log('🔍 مفيش شغل يخص البرمجة دلوقتي.');
    }

  } catch (err) {
    console.log('⛔️ مفيش عناصر ظهرت، ممكن يكون حصل تغيير في الصفحة.');
    console.log(err);
  }

  await browser.close();
}

// تشغيل كل 5 دقايق
scrapeAndSend();
setInterval(scrapeAndSend, 10 * 60 * 1000);
