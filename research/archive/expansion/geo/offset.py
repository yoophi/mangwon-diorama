import ctypes,struct,os
lib=ctypes.CDLL('/usr/lib/libproc.dylib')
buf=ctypes.create_string_buffer(4096)
print(lib.proc_pidfdinfo(17059,3,1,buf,len(buf)),struct.unpack_from('q',buf.raw,8),os.path.getsize('korea.osm.pbf'))
