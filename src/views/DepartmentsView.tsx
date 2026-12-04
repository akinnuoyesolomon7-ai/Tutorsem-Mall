import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Store,
  ArrowRight,
  Shirt,
  Laptop,
  Utensils,
  GraduationCap,
  Building,
  Sparkles,
  Briefcase,
  Music,
} from 'lucide-react';

export const DepartmentsView: React.FC = () => {
  const { departments, businesses, setSelectedDepartmentFilter, setGlobalSearchQuery, setCurrentView } = useApp();

  const approvedBusinesses = businesses.filter((b) => b.status === 'approved');

  const getDepartmentIcon = (iconName: string) => {
    const cls = 'w-7 h-7 text-[#9F6F09] group-hover:text-[#0B1329] transition-colors';
    switch (iconName) {
      case 'Shirt':
        return <Shirt className={cls} />;
      case 'Laptop':
        return <Laptop className={cls} />;
      case 'Utensils':
        return <Utensils className={cls} />;
      case 'GraduationCap':
        return <GraduationCap className={cls} />;
      case 'Building':
        return <Building className={cls} />;
      case 'Sparkles':
        return <Sparkles className={cls} />;
      case 'Briefcase':
        return <Briefcase className={cls} />;
      case 'Music':
        return <Music className={cls} />;
      default:
        return <Store className={cls} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <section className="bg-[#0B1329] text-white border-b border-white/10 py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[#E0AD2B]">
            Commercial Wings
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mt-1.5">
            Mall Departments
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
            Navigate TUTORSEM DIGITAL MALL by industry sector to find verified storefronts and services across Nigeria.
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {departments.map((dept) => {
            const count = approvedBusinesses.filter((b) => b.departmentId === dept.id).length;
            return (
              <article
                key={dept.id}
                onClick={() => {
                  setSelectedDepartmentFilter(dept.id);
                  setGlobalSearchQuery('');
                  setCurrentView('explore');
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedDepartmentFilter(dept.id);
                    setCurrentView('explore');
                  }
                }}
                className="group bg-white border border-slate-200 hover:border-[#C89214] rounded-2xl p-7 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-13 h-13 rounded-xl bg-amber-50 border border-amber-200 group-hover:bg-[#E0AD2B] flex items-center justify-center transition-colors">
                      {getDepartmentIcon(dept.iconName)}
                    </div>
                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                      {count} {count === 1 ? 'listed business' : 'listed businesses'}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#0B1329] group-hover:text-[#9F6F09] transition-colors">
                    {dept.name}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                    {dept.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">View wing directory</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B1329] group-hover:text-[#9F6F09] transition-colors">
                    <span>Explore</span>
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
