import json,torch,cut,sys
from huggingface_hub import hf_hub_download as h
from transformers import Wav2Vec2ForCTC
torch.set_num_threads(4)
R='facebook/wav2vec2-lv-60-espeak-cv-ft'
V={i:t for t,i in json.load(open(h(R,'vocab.json'))).items()}
M=Wav2Vec2ForCTC.from_pretrained(R).eval()
def ph(x):
    x=(x-x.mean())/(x.std()+1e-6)
    with torch.no_grad():i=M(torch.tensor(x)[None]).logits[0].argmax(-1).tolist()
    o=[];p=None
    for a in i:
        if a!=p and V[a] not in('<pad>','|','<s>','</s>','<unk>'):o.append(V[a])
        p=a
    return ' '.join(o)
if __name__=='__main__':
    for f in sys.argv[1:]:print(f,ph(cut.load(f)))
