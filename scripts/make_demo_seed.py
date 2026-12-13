import random, uuid
random.seed(42)
EMAIL='rahul@agrawalkirana.in'
U=lambda: str(uuid.UUID(int=random.getrandbits(128)))
L=[]
w=L.append
def q(s): return "'"+str(s).replace("'","''")+"'"

# ---------- products: (name, brand, category, unit, mrp, cost, stock, reorder, shelf_days, supplier)
P=[
("Amul Taaza Toned Milk 500ml","Amul","Dairy","500 ml",28,25.5,42,30,2,"Amul Dairy Distributors"),
("Amul Butter 100g","Amul","Dairy","100 g",58,52,36,15,120,"Amul Dairy Distributors"),
("Amul Fresh Paneer 200g","Amul","Dairy","200 g",95,84,8,12,6,"Amul Dairy Distributors"),
("Mother Dairy Classic Curd 400g","Mother Dairy","Dairy","400 g",40,35,14,15,4,"Amul Dairy Distributors"),
("Britannia Bread 400g","Britannia","Bakery","400 g",45,39,18,20,3,"Pune Bakery Supplies"),
("Britannia Good Day Cashew 200g","Britannia","Snacks","200 g",40,34,60,20,180,"Pune Bakery Supplies"),
("Parle-G Biscuits 800g","Parle","Snacks","800 g",90,79,44,20,240,"Pune Bakery Supplies"),
("Aashirvaad Shudh Chakki Atta 5kg","Aashirvaad","Staples","5 kg",285,258,26,10,150,"Mahalaxmi Grain Traders"),
("India Gate Basmati Rice 5kg","India Gate","Staples","5 kg",675,610,12,8,365,"Mahalaxmi Grain Traders"),
("Tata Sampann Toor Dal 1kg","Tata Sampann","Staples","1 kg",175,156,6,15,240,"Mahalaxmi Grain Traders"),
("Tata Sampann Moong Dal 1kg","Tata Sampann","Staples","1 kg",160,143,22,12,240,"Mahalaxmi Grain Traders"),
("Madhur Pure Sugar 1kg","Madhur","Staples","1 kg",55,49,70,25,365,"Mahalaxmi Grain Traders"),
("Tata Salt 1kg","Tata","Staples","1 kg",28,24,90,30,730,"Mahalaxmi Grain Traders"),
("Fortune Sunflower Oil 1L","Fortune","Oils & Ghee","1 L",165,149,34,15,270,"Hindustan FMCG Stockist"),
("Saffola Gold Oil 1L","Saffola","Oils & Ghee","1 L",210,190,0,10,270,"Hindustan FMCG Stockist"),
("Amul Pure Ghee 1L","Amul","Oils & Ghee","1 L",650,598,9,6,270,"Amul Dairy Distributors"),
("Maggi 2-Minute Noodles 12-pack","Maggi","Snacks","12 x 70 g",168,150,30,15,270,"Hindustan FMCG Stockist"),
("Haldiram's Aloo Bhujia 400g","Haldiram's","Snacks","400 g",110,96,25,10,150,"Hindustan FMCG Stockist"),
("Lay's Classic Salted 90g","Lay's","Snacks","90 g",30,26,48,20,120,"Hindustan FMCG Stockist"),
("Tata Tea Premium 500g","Tata Tea","Beverages","500 g",290,262,20,10,365,"Hindustan FMCG Stockist"),
("Bru Instant Coffee 100g","Bru","Beverages","100 g",230,207,4,8,365,"Hindustan FMCG Stockist"),
("Thums Up 750ml","Thums Up","Beverages","750 ml",45,39,55,24,180,"Hindustan FMCG Stockist"),
("Real Mixed Fruit Juice 1L","Real","Beverages","1 L",125,110,16,10,180,"Hindustan FMCG Stockist"),
("Bisleri Water 1L","Bisleri","Beverages","1 L",20,16,120,48,365,"Hindustan FMCG Stockist"),
("MDH Garam Masala 100g","MDH","Spices","100 g",92,80,28,10,365,"Mahalaxmi Grain Traders"),
("Everest Turmeric Powder 200g","Everest","Spices","200 g",72,63,33,12,365,"Mahalaxmi Grain Traders"),
("Surf Excel Easy Wash 1kg","Surf Excel","Household","1 kg",140,124,24,10,730,"Hindustan FMCG Stockist"),
("Vim Dishwash Bar 300g","Vim","Household","300 g",30,26,40,15,730,"Hindustan FMCG Stockist"),
("Harpic Toilet Cleaner 500ml","Harpic","Household","500 ml",99,87,14,8,730,"Hindustan FMCG Stockist"),
("Colgate Strong Teeth 200g","Colgate","Personal Care","200 g",115,101,27,10,730,"Hindustan FMCG Stockist"),
("Dettol Original Soap 4x75g","Dettol","Personal Care","4 x 75 g",180,160,19,8,730,"Hindustan FMCG Stockist"),
("Clinic Plus Shampoo 340ml","Clinic Plus","Personal Care","340 ml",205,182,11,6,730,"Hindustan FMCG Stockist"),
("Fresh Onions 1kg","Farm Fresh","Fruits & Vegetables","1 kg",40,30,65,30,14,"Market Yard Vegetable Co."),
("Fresh Potatoes 1kg","Farm Fresh","Fruits & Vegetables","1 kg",35,26,80,30,20,"Market Yard Vegetable Co."),
("Fresh Tomatoes 1kg","Farm Fresh","Fruits & Vegetables","1 kg",30,20,12,25,5,"Market Yard Vegetable Co."),
("Robusta Bananas (dozen)","Farm Fresh","Fruits & Vegetables","12 pcs",60,45,10,12,4,"Market Yard Vegetable Co."),
]
w(f"""-- =====================================================================
-- 02_demo_seed.sql  -  demo store for  Rahul Agrawal  (grocery / kirana)
-- Run AFTER 01_schema.sql and AFTER creating the demo user:
--   Supabase Dashboard -> Authentication -> Users -> Add user -> Create new user
--     Email:    {EMAIL}
--     Password: (your choice)     [x] Auto Confirm User
-- Safe to re-run: it first deletes this demo user's previous demo rows.
-- All dates are relative to the day you run it, so the data always looks current.
-- =====================================================================
DO $seed$
DECLARE
  uid uuid;
BEGIN
  SELECT id INTO uid FROM auth.users WHERE email = '{EMAIL}';
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Create the user {EMAIL} in Authentication -> Users first (tick Auto Confirm User), then run this file again.';
  END IF;

  -- clean previous demo data for this user (makes the script re-runnable)
  DELETE FROM public.delivery_orders    WHERE store_id = uid;
  DELETE FROM public.khata_transactions WHERE store_id = uid;
  DELETE FROM public.khata_accounts     WHERE store_id = uid;
  DELETE FROM public.sales_payments     WHERE sale_id IN (SELECT id FROM public.sales WHERE store_id = uid);
  DELETE FROM public.sale_items         WHERE sale_id IN (SELECT id FROM public.sales WHERE store_id = uid);
  DELETE FROM public.sales              WHERE store_id = uid;
  DELETE FROM public.inventory_ledger   WHERE store_id = uid;
  DELETE FROM public.inventory          WHERE store_id = uid;
  DELETE FROM public.customers          WHERE store_id = uid;
  DELETE FROM public.suppliers          WHERE store_id = uid;
  DELETE FROM public.expenses           WHERE store_id = uid;
  DELETE FROM public.daily_briefs       WHERE store_id = uid;
  DELETE FROM public.activity_logs      WHERE user_id  = uid;

  -- store owner profile
  INSERT INTO public.profiles (id, full_name, username, phone, store_name, store_category, store_size, store_address,
                               city, state, pincode, gst_number, number_of_outlets, role, updated_at)
  VALUES (uid, 'Rahul Agrawal', 'rahul_agrawal', '+91 98220 45123', 'Agrawal Kirana & General Store',
          'Grocery & Supermarket', 'Small (1-5 employees)', 'Shop 4, Mayur Colony, Kothrud',
          'Pune', 'Maharashtra', '411038', '27AAKPA4821R1Z6', 1, 'owner', now())
  ON CONFLICT (id) DO UPDATE SET full_name = excluded.full_name, username = excluded.username, phone = excluded.phone,
    store_name = excluded.store_name, store_category = excluded.store_category, store_size = excluded.store_size,
    store_address = excluded.store_address, city = excluded.city, state = excluded.state, pincode = excluded.pincode,
    gst_number = excluded.gst_number, number_of_outlets = excluded.number_of_outlets, role = excluded.role, updated_at = now();
""")
# suppliers
SUP=[("Amul Dairy Distributors","27AAACA3315K1Z2","Sanjay Kale","+91 98230 11021",1,"Net 7",4.7,True),
("Mahalaxmi Grain Traders","27AAFFM6210P1Z9","Prakash Bhosale","+91 98230 11022",2,"Net 15",4.5,True),
("Hindustan FMCG Stockist","27AAGCH9081Q1Z4","Imran Shaikh","+91 98230 11023",3,"Net 15",4.2,False),
("Pune Bakery Supplies","27AAEFP5542L1Z7","Deepak Joshi","+91 98230 11024",1,"Cash on delivery",4.4,False),
("Market Yard Vegetable Co.","27AAJFM7731M1Z1","Ganesh Shinde","+91 98230 11025",1,"Cash on delivery",4.0,True)]
for n,g,c,ph,lt,pt,r,pref in SUP:
    w(f"  INSERT INTO public.suppliers (store_id,name,gstin,contact_person,phone,address,lead_time_days,payment_terms,rating,is_preferred) VALUES (uid,{q(n)},{q(g)},{q(c)},{q(ph)},'Market Yard, Gultekdi, Pune 411037',{lt},{q(pt)},{r},{str(pref).lower()});")
# inventory
inv=[]
for i,(n,b,cat,unit,mrp,cost,stock,ro,shelf,sup) in enumerate(P):
    iid=U(); inv.append((iid,n,cat,unit,mrp,cost))
    exp = max(1, min(shelf, random.randint(max(1,shelf//3), shelf))) if shelf>10 else shelf
    sku=f"AKS-{i+1:04d}"
    w(f"  INSERT INTO public.inventory (id,store_id,product_name,name,sku,brand,category,unit,quantity,current_stock,price,mrp,cost_price,purchase_price,reorder_level,reorder_point,expiry_date,supplier,gst_rate) VALUES ({q(iid)},uid,{q(n)},{q(n)},{q(sku)},{q(b)},{q(cat)},{q(unit)},{stock},{stock},{mrp},{mrp},{cost},{cost},{ro},{ro},CURRENT_DATE + {exp},{q(sup)},5);")
# customers
CN=[("Priya Sharma","Lane 3, Mayur Colony, Kothrud"),("Amit Kulkarni","Ideal Colony, Kothrud"),("Sneha Deshpande","Karve Nagar, Pune"),
("Rohan Joshi","Erandwane, Pune"),("Neha Patil","Bhusari Colony, Kothrud"),("Vikram Singh","Dahanukar Colony, Kothrud"),
("Kavita Nair","Paud Road, Kothrud"),("Suresh Pawar","Shastri Nagar, Kothrud"),("Anita Gokhale","Mayur Colony, Kothrud"),
("Arjun Rao","Karve Road, Erandwane"),("Meera Iyer","Sahawas Society, Karve Nagar"),("Rahul Mane","Warje, Pune"),
("Pooja Bhat","Ideal Colony, Kothrud"),("Nitin Chavan","Kothrud Depot, Pune"),("Fatima Sayyed","Paud Phata, Kothrud"),
("Siddharth Jain","Law College Road, Erandwane"),("Ritu Agarwal","Mayur Colony, Kothrud"),("Ganesh Kadam","Hingne, Karve Nagar")]
cust=[]
for i,(n,a) in enumerate(CN):
    cid=U(); cust.append((cid,n,a,f"+91 9{random.randint(100000000,999999999)}"))
    w(f"  INSERT INTO public.customers (id,store_id,name,phone,email,address) VALUES ({q(cid)},uid,{q(n)},{q(cust[-1][3])},{q(n.split()[0].lower()+'.'+n.split()[1].lower()+'@example.com')},{q(a+', Pune 411038')});")
# sales
sales=[]; totals={}
for k in range(110):
    sid=U(); days=int(random.random()**1.3*45); hour=random.randint(8,21); minute=random.randint(0,59)
    items=random.sample(inv,random.randint(1,5))
    c=random.choice(cust) if random.random()<0.65 else None
    method=random.choices(["cash","upi","card","credit"],[35,45,12,8 if c else 0])[0]
    sub=0; rows=[]
    for (iid,n,cat,unit,mrp,cost) in items:
        qty=random.choice([1,1,1,2,2,3]); line=mrp*qty
        tax=round(line*0.05/1.05,2); sub+=line
        rows.append(f"  INSERT INTO public.sale_items (sale_id,product_id,product_name,sku,category,unit,unit_price,mrp,purchase_price,quantity,subtotal,tax_pct,tax_amount,discount_amount,total,created_at) VALUES ({q(sid)},{q(iid)},{q(n)},NULL,{q(cat)},{q(unit)},{mrp},{mrp},{cost},{qty},{line},5,{tax},0,{line},now() - interval '{days} days' + interval '{hour} hours {minute} minutes' - interval '{days*0} hours');")
    tax=round(sub*0.05/1.05,2); grand=sub
    inv_no=f"AKS-{2600+k:05d}"
    when=f"date_trunc('day', now()) - interval '{days} days' + interval '{hour} hours {minute} minutes'"
    pstat='pending' if method=='credit' else 'paid'
    w(f"  INSERT INTO public.sales (id,store_id,invoice_number,customer_id,status,cashier_id,subtotal,discount_pct,discount_amount,tax_pct,tax_amount,round_off,grand_total,payment_status,payment_method,created_at,updated_at) VALUES ({q(sid)},uid,{q(inv_no)},{q(c[0]) if c else 'NULL'},'completed',uid,{round(sub-tax,2)},0,0,5,{tax},0,{grand},{q(pstat)},{q(method)},{when},{when});")
    for r in rows: w(r.replace(f"now() - interval '{days} days' + interval '{hour} hours {minute} minutes' - interval '0 hours'",when))
    if method!='credit':
        w(f"  INSERT INTO public.sales_payments (sale_id,payment_method,amount,transaction_ref,created_at) VALUES ({q(sid)},{q(method)},{grand},{q('UPI'+str(random.randint(10**9,10**10-1))) if method=='upi' else 'NULL'},{when});")
    sales.append((sid,c,days,grand,method,when))
    if c: totals[c[0]]=totals.get(c[0],0)+grand
for cid,t in totals.items():
    w(f"  UPDATE public.customers SET total_purchases = {round(t,2)} WHERE id = {q(cid)};")
# khata
for c in cust[:7]:
    aid=U(); bal=0; tx=[]
    for j in range(random.randint(2,4)):
        amt=random.choice([250,400,650,900,1200]); bal+=amt; d=random.randint(5,40)
        tx.append(("credit_given",amt,bal,d))
        if random.random()<0.5:
            pay=min(bal,random.choice([200,300,500])); bal-=pay; tx.append(("payment_received",pay,bal,max(0,d-3)))
    status='overdue' if bal>1500 else 'active'
    w(f"  INSERT INTO public.khata_accounts (id,store_id,customer_id,credit_limit,outstanding_balance,interest_rate,auto_remind,remind_after_days,status,payment_prediction_date) VALUES ({q(aid)},uid,{q(c[0])},5000,{bal},0,true,7,{q(status)},CURRENT_DATE + {random.randint(3,15)});")
    for (t,amt,rb,d) in tx:
        pm="'upi'" if t=='payment_received' else 'NULL'
        w(f"  INSERT INTO public.khata_transactions (account_id,store_id,type,amount,running_balance,payment_method,notes,created_at) VALUES ({q(aid)},uid,{q(t)},{amt},{rb},{pm},{q('Monthly grocery on credit' if t=='credit_given' else 'Part payment received')},now() - interval '{d} days');")
# deliveries: most recent sales with customers
recent=[s for s in sorted(sales,key=lambda s:s[2]) if s[1]][:8]
st=["pending","pending","assigned","assigned","in_transit","delivered","delivered","delivered"]
drivers=["Ramesh Gaikwad","Sunil More"]
for i,(sid,c,days,grand,method,when) in enumerate(recent):
    s=st[i]; dist=round(0.8+random.random()*3.2,2)
    picked="now() - interval '40 minutes'" if s in("in_transit","delivered") else "NULL"
    deliv=f"{when} + interval '90 minutes'" if s=="delivered" else "NULL"
    drv=q(drivers[i%2]) if s!="pending" else "NULL"
    w(f"  INSERT INTO public.delivery_orders (store_id,sale_id,customer_id,customer_name,delivery_address,phone,driver_name,status,priority,delivery_sequence,estimated_distance_km,estimated_time_mins,estimated_fuel_cost,scheduled_at,picked_at,delivered_at,notes) VALUES (uid,{q(sid)},{q(c[0])},{q(c[1])},{q(c[2]+', Pune 411038')},{q(c[3])},{drv},{q(s)},{1 if i<2 else 2 if i<5 else 3},NULL,{dist},{int(6+dist*5)},{round(dist*4.5,2)},now() + interval '{i} hours',{picked},{deliv},{q('Call on arrival' if i%3==0 else None) if i%3==0 else 'NULL'});")
# expenses
for t,a,dsc,d,v in [("Rent",28000,"Monthly shop rent - Mayur Colony",3,"Landlord"),("Utilities",4200,"MSEDCL electricity bill",6,"MSEDCL"),
                    ("Salary",15000,"Helper salary",2,"Staff"),("Transport",1800,"Market Yard pickup tempo",1,"Local tempo"),("Packaging",950,"Carry bags and paper",9,"Shree Packaging")]:
    w(f"  INSERT INTO public.expenses (store_id,expense_type,amount,description,vendor,payment_method,expense_date) VALUES (uid,{q(t)},{a},{q(dsc)},{q(v)},'upi',CURRENT_DATE - {d});")
w("""  INSERT INTO public.daily_briefs (store_id,brief_type,brief_date,ai_summary,data) VALUES (uid,'morning',CURRENT_DATE,
   'Good morning Rahul! Yesterday''s sales were steady. Toor Dal and Saffola Gold oil are below reorder level, and paneer, curd and tomatoes expire within 5 days - consider a small discount. 2 home deliveries are waiting to be assigned.',
   '{"top_products": ["Amul Taaza Toned Milk 500ml", "Britannia Bread 400g", "Fresh Onions 1kg"], "low_stock": ["Tata Sampann Toor Dal 1kg", "Saffola Gold Oil 1L", "Bru Instant Coffee 100g"]}'::jsonb);
  INSERT INTO public.activity_logs (user_id,activity_type,activity_title,activity_description,created_at) VALUES
   (uid,'INVENTORY_UPDATED','Stock received','Received 20 x Aashirvaad Atta 5kg from Mahalaxmi Grain Traders', now() - interval '1 day'),
   (uid,'SALE_COMPLETED','Sale recorded','Counter sale paid by UPI', now() - interval '3 hours'),
   (uid,'DELIVERY_CREATED','Home delivery scheduled','Delivery created for Priya Sharma', now() - interval '2 hours');
END
$seed$;""")
open(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','supabase','setup','02_demo_seed.sql'),'w').write('\n'.join(L)+'\n')
print(len(L))
