import json, os, time
from datetime import datetime

BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "SSAssociates_tasks.json")

CLIENTS = [
    "RUPESH PATADE-GURUSAMRIDHI CHS LTD, SECTOR 14, SANPADA, NAVI MUMBAI",
    "AKASH BARDE -DIMENSION",
    "KARVIN MEHTA -वाशिवली, ता. खालापुर, जि. रायगड",
    "GEETANJALI SACHIN SHINDE_PRIME ROSE CHS LTD_KHARGHAR",
    "NAVNATH HATEKAR_GORDEEP CHS LTD_SANPADA",
    "SAURABH GOEL AND MANJEET SANDHU_PRIYANKA AVENUE BELAPUR",
    "NITIN KISAN BELKAR - NIWARA CO-OP. HSG SEC-03, SANPADA",
    "CHANDRAKANT V NIMBALKAR - SALE CERTIFICATE",
    "ABHIJIT SHEDULKAR- SUYOG RESIDENCY 2, SECTOR 8, SANPADA, NAVI MUMBAI",
    "AMOL PHADTARE- MIDC",
    "NANDLAL JAYNATH YADAV_NL TYPE_NERUL",
    "ABHISHEK KADAM_SHREE HARI CHS LTD",
    "AJAY NARSANNA BHANDARI_SHREE HARI CHS LTD",
    "MANJU JOGESHWAR MANDAL_GARDEN CHS LTD_SANPADA",
    "AJIT ETHAPE-MILLENNIUM TOWER B TYPE CHS LTD, SECTOR 9, SAANPADA, NAVI MUMBAI",
    "VAISHALI CHANDRAKANT HINGE_PRIME ROSE CHS LTD_KHARGHAR",
    "RAVI KUMAR GUPTA_SHIVALAY CHS LTD",
    "SHAMBHU KUMAR SHAH_SAMATA CHS LTD_SEC-4_SANPADA",
    "GOPINATH KHANDAGALE_SIMRAN PALACE CHS LTD_SEC_14_PLOT_13_SANPADA",
    "BELEL_Q_ISLAND RS_MIDC_MAHAPE",
    "ASHALATA POKHARKHAR- SURBHI NIWAS CHS LTD, SECTOR 8, SANPADA, NAVI MUMBAI",
    "SHEETAL UMESH KAMBLE_SATRA PLAZA PREMISES CO-OP SOC LTD_VASHI",
    "SUBHAS TUKARAM SHILIMARKAR_KAMDHENU VOG",
    "VIJAY S PATIL- ANGARIKA CHS SECTOR 04 VASHI",
    "MOHAMMAD ARIF SANAULLAH SHAIKH_SUKRUTI CHS LTD_SEC 30_VASHI",
    "JAGRUT ASHOK SALVE_ASHTAVINAYAK APARTMENT A WING CHS LTD_SEC-5, SANPADA",
    "RAM NARSH GUPTA -OMKAR KRUPA CHS LTD.",
]

CHECKLIST_ITEMS = ["Agreement","Sale Deed / Soc Doc","CIDCO Doc",
                   "CIDCO Transfer","CIDCO Mortgage","Other Work",
                   "Heirship Matters","Other Court Work"]

try:
    with open(DATA_FILE,encoding="utf-8") as f:
        tasks = json.load(f)
except:
    tasks = []

existing = {t["title"].strip().lower() for t in tasks}
added = 0

for client in CLIENTS:
    title = client.strip()
    if title.lower() in existing:
        continue
    task = {
        "id": int(time.time()*1000)+added,
        "title": title, "client": title, "desc": "",
        "deadline": "", "priority": "🟡 Medium",
        "category": "All Work", "staff": "Self", "agent": "",
        "status": "Pending",
        "created": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "checklist": {i: False for i in CHECKLIST_ITEMS},
        "reminded": False, "dl_warned": False,
        "remind_at": "", "is_call": False
    }
    tasks.insert(0, task)
    existing.add(title.lower())
    added += 1
    time.sleep(0.002)

with open(DATA_FILE,"w",encoding="utf-8") as f:
    json.dump(tasks, f, indent=2, ensure_ascii=False)

print(f"Added {added} clients. Total: {len(tasks)}")
