import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
  doc,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_APP_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// ================= ADMIN LOGIN =================
function AdminLogin({ onLogin }) {
  const [form, setForm] = useState({ title: "", model: "", price: "", image: null });
  const [error, setError] = useState("");

  const login = async () => {
    try {
      await signInWithEmailAndPassword(auth, form.email, form.password);
      onLogin();
    } catch {
      setError("Invalid admin credentials");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card className="w-full max-w-md rounded-2xl shadow-xl">
        <CardContent className="p-6">
          <h1 className="text-2xl font-bold mb-4">Admin Login</h1>
          <Input placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} className="mb-3" />
          <Input type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} className="mb-3" />
          {error && <p className="text-red-500 mb-2">{error}</p>}
          <Button className="w-full" onClick={login}>Login</Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ================= ADMIN DASHBOARD =================
function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ title: "", model: "", price: "", category: "", image: null });

  const fetchProducts = async () => {
    const snap = await getDocs(collection(db, "products"));
    setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  const addProduct = async () => {
    let imageUrl = "";

    if (form.image) {
      const imageRef = ref(storage, `products/${Date.now()}_${form.image.name}`);
      await uploadBytes(imageRef, form.image);
      imageUrl = await getDownloadURL(imageRef);
    }

    await addDoc(collection(db, "products"), {
      title: form.title,
      model: form.model,
      price: form.price,
      category: form.category,
      image: imageUrl,
    });

    setForm({ title: "", model: "", price: "", category: "", image: null });
    fetchProducts();
  };

  const removeProduct = async (id) => {
    await deleteDoc(doc(db, "products", id));
    fetchProducts();
  };

  useEffect(() => { fetchProducts(); }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <Card className="mb-8 shadow-lg">
        <CardContent className="p-4 grid gap-3">
          <Input placeholder="Part Name" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <Input placeholder="Vehicle Model" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} />
          <Input placeholder="Category (Engine, Body, Electrical…)" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} />
          <Input placeholder="Price (KES)" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
          <Input type="file" accept="image/*" onChange={e => setForm({ ...form, image: e.target.files[0] })} />
          <Button onClick={addProduct}>Add Product</Button>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        {products.map(p => (
          <Card key={p.id} className="shadow">
            <CardContent className="p-4">
              {p.image && <img src={p.image} alt={p.title} className="h-40 w-full object-cover rounded-xl mb-3" />}
              <h2 className="font-semibold">{p.title}</h2>
              <p className="text-sm text-gray-600">{p.model}</p>
              <p className="text-xs text-gray-500">{p.category}</p>
              <p className="font-bold mt-1">KES {p.price}</p>
              <Button variant="destructive" className="mt-3 w-full" onClick={() => removeProduct(p.id)}>Delete</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ================= PUBLIC STORE =================
function PublicStore() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getDocs(collection(db, "products")).then(snap => {
      setProducts(snap.docs.map(d => d.data()));
    });
  }, []);

  const filtered = products.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.model.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">Auto Spares Available</h1>
      <input
        className="w-full p-3 border rounded-xl mb-6"
        placeholder="Search by part, model, or category"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />
      <div className="grid md:grid-cols-3 gap-4">
        {filtered.map((p, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              {p.image && <img src={p.image} alt={p.title} className="h-40 w-full object-cover rounded-xl mb-3" />}
              <h2 className="font-semibold">{p.title}</h2>
              <p className="text-sm">{p.model}</p>
              <p className="text-xs text-gray-500">{p.category}</p>
              <p className="font-bold">KES {p.price}</p>
              <a href={`https://wa.me/254790671661?text=Hello,%20I%20am%20interested%20in%20the%20${encodeURIComponent(p.title)}`} target="_blank" rel="noopener noreferrer">
                <Button className="mt-3 w-full">WhatsApp Seller</Button>
              </a>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ================= PUBLIC STORE =================
function PublicStore() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    getDocs(collection(db, "products")).then(snap => {
      setProducts(snap.docs.map(d => d.data()));
    });
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Auto Spares Available</h1>
      <div className="grid md:grid-cols-3 gap-4">
        {products.map((p, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <h2 className="font-semibold">{p.title}</h2>
              <p>{p.model}</p>
              <p className="font-bold">KES {p.price}</p>
              <a href={`https://wa.me/254790671661?text=Hello,%20I%20am%20interested%20in%20the%20${encodeURIComponent(p.title)}`} target="_blank" rel="noopener noreferrer">
                <Button className="mt-3 w-full">WhatsApp Seller</Button>
              </a>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ================= ROOT =================
export default function SpareLinkApp() {
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    onAuthStateChanged(auth, user => setAdmin(!!user));
  }, []);

  if (!admin) return <AdminLogin onLogin={() => setAdmin(true)} />;

  return <AdminDashboard />;
}
