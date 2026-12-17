import { DataSource } from "typeorm";
const catalog = [
  ["Беспроводные наушники Air Pro", "Аудио", 3490],
  ["Умные часы Pulse S2", "Аксессуары", 4990],
  ["Портативная колонка Sound Mini", "Аудио", 2690],
  ["Внешний аккумулятор 20 000 мА·ч", "Питание", 2390],
  ["Зарядное устройство GaN 65 Вт", "Питание", 1690],
  ["Беспроводная мышь Silent", "Аксессуары", 1490],
  ["Наушники Studio Max", "Аудио", 5990],
  ["USB-хаб 6 в 1", "Аксессуары", 2190],
  ["Кабель USB-C 2 м", "Питание", 590],
  ["Зарядная станция Duo", "Питание", 3290],
  ["Фитнес-браслет Move", "Аксессуары", 1990],
  ["Колонка Sound Go", "Аудио", 1790],
] as const;

export async function seed(source: DataSource) {
  await source.transaction(async (db) => {
    if ((await db.query("SELECT 1 FROM product LIMIT 1")).length) {
      for (const [i, [name]] of catalog.entries())
        await db.query(
          "UPDATE product SET image_url=$1 WHERE sku=$2 AND name=$3 AND (image_url IS NULL OR image_url=replace($1,'/catalog/','/products/'))",
          ["/catalog/" + (1001 + i) + ".jpg", "EX-" + (1001 + i), name],
        );
      return;
    }
    await db.query("INSERT INTO marketplace VALUES ('Ozon'),('Wildberries')");
    for (const [index, [name, category, price]] of catalog.entries()) {
      const id = index + 1;
      await db.query(
        "INSERT INTO product(id,sku,name,category,image_url) VALUES ($1,$2,$3,$4,$5)",
        [
          id,
          "EX-" + (1000 + id),
          name,
          category,
          "/catalog/" + (1000 + id) + ".jpg",
        ],
      );
      await db.query(
        `INSERT INTO listing SELECT $1::int*2+n, $1, name, concat(name,'-', $1::int)
 FROM (VALUES (0,'Ozon'),(1,'Wildberries')) m(n,name)`,
        [id],
      );
      await db.query(
        `INSERT INTO sale(listing_id,sold_on,qty,price,unit_cost)
 SELECT id, (now() at time zone 'Europe/Moscow')::date-d,
 greatest(1, round((15-$1::int)* (case when market='Ozon' then 1 else .76 end)
 * (1.25-d*.002 + .23*sin(d*.78)+.13*cos(d*2.7)+.21*sin(d*.32)+.33*cos(d*1.6+id))))::int,
 $2::numeric, $2::numeric * (case when product_id IN (9,12) then .79 else .36+.021*product_id end)
 FROM listing CROSS JOIN generate_series(0,179) d WHERE product_id=$1`,
        [id, price],
      );
    }
    await db.query(`INSERT INTO sale_return(sale_id,qty,returned_on) SELECT id,1,sold_on FROM sale WHERE id%7=0;
 INSERT INTO financial_operation(sale_id,booked_on,kind,amount)
 SELECT s.id,sold_on,kind,amount FROM sale s JOIN listing l ON l.id=s.listing_id
 LEFT JOIN sale_return r ON r.sale_id=s.id
 CROSS JOIN LATERAL (VALUES
 ('commission',s.price*(s.qty-coalesce(r.qty,0))*CASE WHEN market='Ozon' THEN .155 ELSE .18 END),
 ('logistics', (s.qty+coalesce(r.qty,0))*132),
 ('ads',s.price*s.qty*(.04+.012*(s.id%6)+.025*sin((sold_on-date '2025-01-01')*.9)))
 ) e(kind,amount)`);
  });
}
