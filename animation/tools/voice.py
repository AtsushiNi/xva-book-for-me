"""読み上げを作る（声は VOICEVOX:九州そら）。
  voice.py 003 --kana  … 全文の読みを仮名で出す（誤読の点検用）
  voice.py 003         … 場面ごとの mp3 と、説明ごとの長さ voice.js を build/ch-003 に作る
一度作った音は .cache/clips に残し、字幕か読みが変わった説明だけを作り直す。"""
import sys,os,json,wave,hashlib,subprocess,fcntl
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from say import norm
from voicevox_core.blocking import Onnxruntime,OpenJtalk,Synthesizer,VoiceModelFile
STYLE,SPEED=16,1.08
A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));C=A+'/.cache';ch=sys.argv[1];out=f'{A}/build/ch-{ch}'
own=json.load(open(f'{A}/ch-{ch}/say.json')) if os.path.exists(f'{A}/ch-{ch}/say.json') else []
caps=[[norm(x,own) for x in s] for s in json.load(open(out+'/caps.json'))]
jt=OpenJtalk(C+'/dic')
if '--kana' in sys.argv:
    for i,s in enumerate(caps):
        for k,x in enumerate(s):print(f'{i+1}-{k+1}',''.join(''.join(m.text for m in p.moras)+('、' if p.pause_mora else '') for p in jt.analyze(x)))
    sys.exit()
os.makedirs(C+'/clips',exist_ok=True)
lock=open(C+'/voice.lock','w') # 合成はCPUを使い切るので、章が重なったら順番を待つ
try:fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
except BlockingIOError:print('ほかの章の合成が終わるのを待つ',flush=True);fcntl.flock(lock,fcntl.LOCK_EX)
os.makedirs(out+'/voice',exist_ok=True)
for f in os.listdir(out+'/voice'):os.remove(f'{out}/voice/{f}')
y=Synthesizer(Onnxruntime.load_once(filename=C+'/ort/lib/libvoicevox_onnxruntime.so.1.17.3'),jt,acceleration_mode='CPU',cpu_num_threads=os.cpu_count())
with VoiceModelFile.open(C+'/dl/2.vvm') as m:y.load_voice_model(m)
D=[]
for i,s in enumerate(caps):
    pcm=b'';d=[]
    for n in s:
        f=f"{C}/clips/{hashlib.md5(f'{STYLE}|{SPEED}|{n}'.encode()).hexdigest()}.wav"
        if not os.path.exists(f):
            q=y.create_audio_query(n,STYLE);q.speed_scale=SPEED;q.pre_phoneme_length=.25;q.post_phoneme_length=.6
            open(f+'.part','wb').write(y.synthesis(q,STYLE));os.replace(f+'.part',f)
        with wave.open(f) as w:r=w.getframerate();b=w.readframes(w.getnframes())
        b+=b'\0'*max(0,int(5.5*r)*2-len(b)) # 短い説明も5.5秒は見せる
        d.append(round(len(b)/2/r,3));pcm+=b
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(r),'-ac','1','-i','-','-b:a','48k',f'{out}/voice/{i+1:02d}.mp3'],input=pcm,check=True)
    D.append(d);print(f'場面{i+1} {sum(d):.0f}秒',flush=True)
open(out+'/voice.js','w').write('// 説明ごとの読み上げの長さ（秒）。声は VOICEVOX:九州そら\nconst VOICE='+json.dumps(D)+';\n')
t=sum(map(sum,D));print(f'合計 {t//60:.0f}分{t%60:02.0f}秒')
