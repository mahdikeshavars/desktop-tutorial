"""Single source for the reference list: writes refs.json (used by the Word script), refs.bib and refs.ris."""
import json

R = [
 dict(key="Wolpert1997", type="article", authors=["Wolpert, David H.", "Macready, William G."], title="No free lunch theorems for optimization", journal="IEEE Transactions on Evolutionary Computation", year=1997, volume="1", number="1", pages="67-82"),
 dict(key="Sorensen2015", type="article", authors=["Sörensen, Kenneth"], title="Metaheuristics—the metaphor exposed", journal="International Transactions in Operational Research", year=2015, volume="22", number="1", pages="3-18"),
 dict(key="Li2014", type="article", authors=["Li, Xiangtao", "Zhang, Jie", "Yin, Minghao"], title="Animal migration optimization: an optimization algorithm inspired by animal migration behavior", journal="Neural Computing and Applications", year=2014, volume="24", pages="1867-1877", doi="10.1007/s00521-013-1433-8", note="Online 2013; verify issue and pages"),
 dict(key="Kennedy1995", type="inproceedings", authors=["Kennedy, James", "Eberhart, Russell"], title="Particle swarm optimization", journal="Proceedings of the IEEE International Conference on Neural Networks", year=1995, pages="1942-1948"),
 dict(key="Mirjalili2014", type="article", authors=["Mirjalili, Seyedali", "Mirjalili, Seyed Mohammad", "Lewis, Andrew"], title="Grey wolf optimizer", journal="Advances in Engineering Software", year=2014, volume="69", pages="46-61"),
 dict(key="Mirjalili2016", type="article", authors=["Mirjalili, Seyedali", "Lewis, Andrew"], title="The whale optimization algorithm", journal="Advances in Engineering Software", year=2016, volume="95", pages="51-67"),
 dict(key="Yao1999", type="article", authors=["Yao, Xin", "Liu, Yong", "Lin, Guangming"], title="Evolutionary programming made faster", journal="IEEE Transactions on Evolutionary Computation", year=1999, volume="3", number="2", pages="82-102"),
 dict(key="Derrac2011", type="article", authors=["Derrac, Joaquín", "García, Salvador", "Molina, Daniel", "Herrera, Francisco"], title="A practical tutorial on the use of nonparametric statistical tests as a methodology for comparing evolutionary and swarm intelligence algorithms", journal="Swarm and Evolutionary Computation", year=2011, volume="1", number="1", pages="3-18"),
 dict(key="Cao2013", type="article", authors=["Cao, Yi", "Li, Xiangtao", "Wang, Jianan"], title="Opposition-based animal migration optimization", journal="Journal of Applied Mathematics", year=2013, doi="10.1155/2013/308250", note="VERIFY journal, volume, article number"),
 dict(key="Ma2015", type="article", authors=["Ma, Mingzhi", "Luo, Qifang", "Zhou, Yongquan", "Chen, Xin", "Li, Liangliang"], title="An improved animal migration optimization algorithm for clustering analysis", journal="Mathematical Problems in Engineering", year=2015, doi="10.1155/2015/194792", note="VERIFY journal, volume, article number"),
 dict(key="Luo2016", type="article", authors=["Luo, Qifang", "Ma, Mingzhi", "Zhou, Yongquan"], title="A novel animal migration algorithm for global numerical optimization", journal="Computer Science and Information Systems", year=2016, doi="10.2298/CSIS141229041L", note="VERIFY volume and pages"),
 dict(key="Hou2016", type="article", authors=["Hou, Lei", "Gao, Jian", "Chen, Rong"], title="An information entropy-based animal migration optimization algorithm for data clustering", journal="Entropy", year=2016, volume="18", number="5", pages="185", doi="10.3390/e18050185"),
 dict(key="LevyAMO2016", type="inproceedings", authors=["VERIFY AUTHORS (see IEEE page)"], title="Levy flight based animal migration optimization algorithm", journal="IEEE conference (ICRAIE 2016)", year=2016, doi="10.1109/ICRAIE.2016.7939570", note="VERIFY authors and proceedings"),
 dict(key="Gulcu2022", type="article", authors=["Gülcü, Şaban"], title="An improved animal migration optimization algorithm to train the feed-forward artificial neural networks", journal="VERIFY journal", year=2022, url="https://pmc.ncbi.nlm.nih.gov/articles/PMC8578534/", note="Online 2021, print 2022; VERIFY journal, volume, pages"),
 dict(key="Ulker2016", type="article", authors=["Ülker, Ezgi Deniz", "Ülker, Sadık"], title="Antenna design using animal migration optimisation algorithm", journal="VERIFY journal", year=2016, doi="10.1049/joe.2016.0123", note="VERIFY journal, volume, pages"),
 dict(key="Ulker2018", type="article", authors=["Ülker, Ezgi"], title="An elitist approach for solving the traveling salesman problem using an animal migration optimization algorithm", journal="VERIFY journal", year=2018, doi="10.3906/elk-1705-61", note="VERIFY journal, volume, pages"),
 dict(key="Son2018", type="article", authors=["Son, Le Hoang", "et al."], title="ARM-AMO: an efficient association rule mining algorithm based on animal migration optimization", journal="Knowledge-Based Systems", year=2018, doi="10.1016/j.knosys.2018.04.038", note="VERIFY full author list, volume, pages"),
 dict(key="Dash2022", type="article", authors=["Dash, Stita Pragnya", "Subhashini, K. R.", "Chinta, Pridvi"], title="Development of a boundary assigned animal migration optimization algorithm and its application to optimal power flow study", journal="Expert Systems with Applications", year=2022, doi="10.1016/j.eswa.2022.116776", note="VERIFY volume and pages"),
 dict(key="Rai2024", type="article", authors=["Rai, Riya", "Kushwah, Virendra Singh"], title="Animal migration optimization: a survey", journal="VERIFY journal (IJCSE)", year=None, url="https://ijcseonline.org/index.php/j/article/view/1283", note="VERIFY year, volume, pages"),
 dict(key="Dragoi2021", type="article", authors=["Dragoi, Elena Niculina", "Dafinescu, Vlad"], title="Review of metaheuristics inspired from the animal kingdom", journal="Mathematics", year=2021, volume="9", number="18", pages="2335", doi="10.3390/math9182335"),
 dict(key="Rajwar2023", type="article", authors=["Rajwar, Kanchan", "Deep, Kusum", "Das, Swagatam"], title="An exhaustive review of the metaheuristic algorithms for search and optimization: taxonomy, applications, and open challenges", journal="Artificial Intelligence Review", year=2023, doi="10.1007/s10462-023-10470-y", note="VERIFY volume and pages"),
 dict(key="Liu2022", type="article", authors=["Liu, Jing", "et al."], title="A survey, taxonomy and progress evaluation of three decades of swarm optimisation", journal="Artificial Intelligence Review", year=2022, doi="10.1007/s10462-021-10095-z", note="VERIFY full author list, volume, pages"),
 dict(key="Storn1997", type="article", authors=["Storn, Rainer", "Price, Kenneth"], title="Differential evolution—a simple and efficient heuristic for global optimization over continuous spaces", journal="Journal of Global Optimization", year=1997, volume="11", number="4", pages="341-359"),
 dict(key="Eiben1999", type="article", authors=["Eiben, Ágoston E.", "Hinterding, Robert", "Michalewicz, Zbigniew"], title="Parameter control in evolutionary algorithms", journal="IEEE Transactions on Evolutionary Computation", year=1999, volume="3", number="2", pages="124-141"),
 dict(key="Brest2006", type="article", authors=["Brest, Janez", "Greiner, Sašo", "Bošković, Borko", "Mernik, Marjan", "Žumer, Viljem"], title="Self-adapting control parameters in differential evolution: a comparative study on numerical benchmark problems", journal="IEEE Transactions on Evolutionary Computation", year=2006, volume="10", number="6", pages="646-657"),
 dict(key="Qin2009", type="article", authors=["Qin, A. Kai", "Huang, Vicky Ling", "Suganthan, Ponnuthurai N."], title="Differential evolution algorithm with strategy adaptation for global numerical optimization", journal="IEEE Transactions on Evolutionary Computation", year=2009, volume="13", number="2", pages="398-417"),
 dict(key="Kennedy2002", type="inproceedings", authors=["Kennedy, James", "Mendes, Rui"], title="Population structure and particle swarm performance", journal="Proceedings of the 2002 Congress on Evolutionary Computation", year=2002, pages="1671-1676", note="VERIFY pages"),
 dict(key="Tanabe2013", type="inproceedings", authors=["Tanabe, Ryoji", "Fukunaga, Alex"], title="Success-history based parameter adaptation for differential evolution", journal="Proceedings of the 2013 IEEE Congress on Evolutionary Computation", year=2013, pages="71-78", note="VERIFY pages"),
 dict(key="Garcia2010", type="article", authors=["García, Salvador", "Fernández, Alberto", "Luengo, Julián", "Herrera, Francisco"], title="Advanced nonparametric tests for multiple comparisons in the design of experiments in computational intelligence and data mining: experimental analysis of power", journal="Information Sciences", year=2010, volume="180", number="10", pages="2044-2064"),
 dict(key="Heidari2019", type="article", authors=["Heidari, Ali Asghar", "Mirjalili, Seyedali", "Faris, Hossam", "Aljarah, Ibrahim", "Mafarja, Majdi", "Chen, Huiling"], title="Harris hawks optimization: algorithm and applications", journal="Future Generation Computer Systems", year=2019, volume="97", pages="849-872"),
 dict(key="Li2020", type="article", authors=["Li, Shimin", "Chen, Huiling", "Wang, Mingjing", "Heidari, Ali Asghar", "Mirjalili, Seyedali"], title="Slime mould algorithm: a new method for stochastic optimization", journal="Future Generation Computer Systems", year=2020, volume="111", pages="300-323"),
 dict(key="Sandgren1990", type="article", authors=["Sandgren, Eric"], title="Nonlinear integer and discrete programming in mechanical design optimization", journal="Journal of Mechanical Design", year=1990, volume="112", number="2", pages="223-229"),
 dict(key="Coello2002", type="article", authors=["Coello Coello, Carlos A."], title="Theoretical and numerical constraint-handling techniques used with evolutionary algorithms: a survey of the state of the art", journal="Computer Methods in Applied Mechanics and Engineering", year=2002, volume="191", number="11-12", pages="1245-1287"),
 dict(key="Das2011", type="article", authors=["Das, Swagatam", "Suganthan, Ponnuthurai N."], title="Differential evolution: a survey of the state-of-the-art", journal="IEEE Transactions on Evolutionary Computation", year=2011, volume="15", number="1", pages="4-31"),
 dict(key="Crepinsek2013", type="article", authors=["Črepinšek, Matej", "Liu, Shih-Hsi", "Mernik, Marjan"], title="Exploration and exploitation in evolutionary algorithms: a survey", journal="ACM Computing Surveys", year=2013, volume="45", number="3", pages="35"),
]

# ---- details verified against publisher / indexing pages (web search) ----
UPD = {
 "Li2014": dict(volume="24", number="7-8", pages="1867-1877", year=2014, note=None),
 "Cao2013": dict(journal="Mathematical Problems in Engineering", volume="2013", pages="1-7", note=None),
 "Ma2015": dict(journal="Discrete Dynamics in Nature and Society", volume="2015", pages="194792", note=None),
 "Gulcu2022": dict(journal="Arabian Journal for Science and Engineering", year=2022, volume="47", pages="9557-9581", doi="10.1007/s13369-021-06286-z", url=None, note=None),
 "Ulker2016": dict(authors=["Ülker, E. D.", "Ülker, S."], journal="The Journal of Engineering", year=2016, note="TO COMPLETE: issue and article number"),
 "Ulker2018": dict(journal="Turkish Journal of Electrical Engineering and Computer Sciences", volume="26", number="1", pages="605-617", note=None),
 "Kennedy2002": dict(note=None), "Tanabe2013": dict(note=None),
 "Luo2016": dict(note="TO COMPLETE: volume and pages"), "Son2018": dict(note="TO COMPLETE: full author list, volume, pages"),
 "Dash2022": dict(note="TO COMPLETE: volume and pages"), "Rajwar2023": dict(note="TO COMPLETE: volume and pages"),
 "Liu2022": dict(note="TO COMPLETE: full author list, volume, pages"),
 "LevyAMO2016": dict(authors=["TO COMPLETE (see IEEE page)"], note="TO COMPLETE: authors and proceedings details"),
 "Rai2024": dict(note="TO COMPLETE: year, volume, pages"),
}
for r in R:
    r.update(UPD.get(r["key"], {}))
    if r.get("note") is None: r.pop("note", None)
    if r.get("url") is None: r.pop("url", None)
for r in R:
    if r["journal"].startswith("VERIFY"): r["journal"] = "TO COMPLETE"
KEYS = [r["key"] for r in R]
json.dump(R, open("refs.json", "w"), indent=1, ensure_ascii=False)

def bib(r):
    t = "inproceedings" if r["type"] == "inproceedings" else "article"
    f = [("author", " and ".join(r["authors"])), ("title", "{" + r["title"] + "}")]
    f.append(("booktitle" if t == "inproceedings" else "journal", r["journal"]))
    for k in ("year", "volume", "number", "pages", "doi", "url", "note"):
        v = r.get(k)
        if v: f.append((k, str(v).replace("-", "--") if k == "pages" else str(v)))
    return f"@{t}{{{r['key']},\n" + ",\n".join(f"  {k} = {{{v}}}" for k, v in f) + "\n}\n"

def ris(r):
    L = ["TY  - " + ("CONF" if r["type"] == "inproceedings" else "JOUR")]
    L += ["AU  - " + a for a in r["authors"]] + ["TI  - " + r["title"], ("T2  - " if r["type"] == "inproceedings" else "JO  - ") + r["journal"]]
    if r.get("year"): L.append(f"PY  - {r['year']}")
    if r.get("volume"): L.append("VL  - " + r["volume"])
    if r.get("number"): L.append("IS  - " + r["number"])
    if r.get("pages"):
        p = r["pages"].split("-"); L.append("SP  - " + p[0]); 
        if len(p) > 1: L.append("EP  - " + p[-1])
    if r.get("doi"): L.append("DO  - " + r["doi"])
    if r.get("url"): L.append("UR  - " + r["url"])
    if r.get("note"): L.append("N1  - " + r["note"])
    L.append("ER  - ")
    return "\n".join(L) + "\n"

open("refs.bib", "w", encoding="utf-8").write("\n".join(bib(r) for r in R))
open("refs.ris", "w", encoding="utf-8").write("\n".join(ris(r) for r in R))
print(len(R), "references written")
